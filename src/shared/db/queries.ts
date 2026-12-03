import type { Game } from "@shared/types/games.js";
import { type DiscordId, UserFacingError } from "@shared/types/users.js";
import { and, eq, gt, lte } from "drizzle-orm";
import { db } from "./index.js";
import {
	type NewGameProfile,
	type NewPendingVerification,
	type NewUser,
	pendingVerifications,
	userGameProfiles,
	users,
} from "./schema.js";

export async function getUser(discordId: DiscordId) {
	const [existing] = await db
		.select()
		.from(users)
		.where(eq(users.discordId, discordId))
		.limit(1);

	return existing;
}

export async function getOrCreateUser(user: NewUser) {
	const [created] = await db
		.insert(users)
		.values(user)
		.onConflictDoNothing({ target: users.discordId })
		.returning();

	if (created) return created;

	const [existing] = await db
		.select()
		.from(users)
		.where(eq(users.discordId, user.discordId))
		.limit(1);

	if (!existing) throw new Error("User not found after conflict");

	return existing;
}

export async function getGameProfilesByUser(userId: number, game: Game) {
	return await db
		.select({ uid: userGameProfiles.uid, region: userGameProfiles.region })
		.from(userGameProfiles)
		.where(
			and(eq(userGameProfiles.userId, userId), eq(userGameProfiles.game, game)),
		);
}

export async function insertGameProfile(profile: NewGameProfile) {
	const [created] = await db
		.insert(userGameProfiles)
		.values(profile)
		.onConflictDoNothing({
			target: [userGameProfiles.game, userGameProfiles.uid],
		})
		.returning();

	if (!created) {
		const [owner] = await db
			.select({ discordId: users.discordId })
			.from(users)
			.where(eq(users.id, profile.userId))
			.limit(1);

		const mention = owner ? `<@${owner.discordId}>` : "another user";
		throw new UserFacingError(
			`Profile for game \`${profile.game}\` with uid \`${profile.uid}\` is already linked to ${mention}!`,
		);
	}

	return created;
}

export async function getOrCreatePendingVerification(
	data: NewPendingVerification,
) {
	const now = new Date();

	const [result] = await db
		.insert(pendingVerifications)
		.values(data)
		.onConflictDoUpdate({
			target: [pendingVerifications.game, pendingVerifications.uid],
			set: {
				userId: data.userId,
				region: data.region,
				token: data.token,
				expiresAt: data.expiresAt,
			},
			setWhere: lte(pendingVerifications.expiresAt, now),
		})
		.returning();

	if (result) return result;

	const [existing] = await db
		.select()
		.from(pendingVerifications)
		.where(
			and(
				eq(pendingVerifications.game, data.game),
				eq(pendingVerifications.uid, data.uid),
				gt(pendingVerifications.expiresAt, new Date()),
			),
		)
		.limit(1);

	if (!existing) {
		throw new Error("Could not retrieve pending verification");
	}

	return existing;
}
