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
	discordUsername: text("discord_username"),
	isBanned: boolean("is_banned").default(false).notNull(),
	banReason: text("ban_reason"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});

export const userGameUids = pgTable(
	"user_game_uids",
	{
		id: serial("id").primaryKey(),
		userId: integer("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		game: gameEnum("game").notNull(),
		uid: text("uid").notNull(),
		region: text("region"),
		nickname: text("nickname"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("user_game_uids_user_game_uid_idx").on(
			table.userId,
			table.game,
			table.uid,
		),
	],
);

export const userSelectSchema = createSelectSchema(users);

export const userInsertSchema = createInsertSchema(users, {
	discordId: discordIdSchema,
	discordUsername: (schema) => schema.trim().min(1).max(32),
	banReason: (schema) => schema.trim().min(1).max(500),
}).omit({
	id: true,
	createdAt: true,
	updatedAt: true,
});

export const userUpdateSchema = createUpdateSchema(users, {
	discordId: discordIdSchema,
	discordUsername: (schema) => schema.trim().min(1).max(32),
	banReason: (schema) => schema.trim().min(1).max(500),
}).omit({
	id: true,
	createdAt: true,
	updatedAt: true,
});

export const userGameUidSelectSchema = createSelectSchema(userGameUids);

export type User = z.infer<typeof userSelectSchema>;
export type NewUser = z.infer<typeof userInsertSchema>;
export type UpdateUser = z.infer<typeof userUpdateSchema>;

export type UserGameUid = z.infer<typeof userGameUidSelectSchema>;
