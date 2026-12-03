import { AVAILABLE_GAMES } from "@shared/types/games.js";
import { discordIdSchema } from "@shared/types/users.js";
import {
	boolean,
	integer,
	pgEnum,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";
import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-orm/zod";
import type { z } from "zod";

export const gameEnum = pgEnum("game", AVAILABLE_GAMES);

export const users = pgTable("users", {
	id: serial("id").primaryKey(),
	discordId: text("discord_id").notNull().unique(),
	isBanned: boolean("is_banned").default(false).notNull(),
	banReason: text("ban_reason"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});

export const userGameProfiles = pgTable(
	"user_game_profiles",
	{
		id: serial("id").primaryKey(),
		userId: integer("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		game: gameEnum("game").notNull(),
		uid: text("uid").notNull(),
		region: text("region").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("user_game_profiles_game_uid_idx").on(table.game, table.uid),
	],
);

export const pendingVerifications = pgTable(
	"pending_verifications",
	{
		id: serial().primaryKey(),
		userId: integer("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		game: gameEnum("game").notNull(),
		uid: text("uid").notNull(),
		region: text("region").notNull(),
		token: text("token").notNull(),
		expiresAt: timestamp().notNull(),
		createdAt: timestamp().defaultNow().notNull(),
	},
	(table) => [
		uniqueIndex("pending_verifications_game_uid_idx").on(table.game, table.uid),
	],
);

export const userSelectSchema = createSelectSchema(users);

export const userInsertSchema = createInsertSchema(users, {
	discordId: discordIdSchema,
	banReason: (schema) => schema.trim().min(1).max(500).optional(),
}).omit({
	id: true,
	createdAt: true,
	updatedAt: true,
});

export const userUpdateSchema = createUpdateSchema(users, {
	discordId: discordIdSchema,
	banReason: (schema) => schema.trim().min(1).max(500),
}).omit({
	id: true,
	createdAt: true,
	updatedAt: true,
});

export const userGameProfileSelectSchema = createSelectSchema(userGameProfiles);

export const userGameProfileInsertSchema = createInsertSchema(
	userGameProfiles,
).omit({
	id: true,
	createdAt: true,
	updatedAt: true,
});

export const pendingVerificationSchema =
	createSelectSchema(pendingVerifications);
export const pendingVerificationInsertSchema = createInsertSchema(
	pendingVerifications,
).omit({
	id: true,
	createdAt: true,
});

export type User = z.infer<typeof userSelectSchema>;
export type NewUser = z.infer<typeof userInsertSchema>;
export type UpdateUser = z.infer<typeof userUpdateSchema>;

export type GameProfile = z.infer<typeof userGameProfileSelectSchema>;
export type NewGameProfile = z.infer<typeof userGameProfileInsertSchema>;

export type PendingVerification = z.infer<typeof pendingVerifications>;
export type NewPendingVerification = z.infer<
	typeof pendingVerificationInsertSchema
>;
