import type { Game } from "@shared/types/games.js";
import { and, eq } from "drizzle-orm";
import { UserFacingError } from "../types/users.js";
import { db } from "./index.js";
import {
	type NewGameProfile,
	type NewUser,
	userGameProfiles,
	users,
} from "./schema.js";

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

export async function getGameProfileByUid(game: Game, uid: string) {
	const [profile] = await db
		.select({
			id: userGameProfiles.userId,
			game: userGameProfiles.game,
			uid: userGameProfiles.uid,
		})
		.from(userGameProfiles)
		.where(and(eq(userGameProfiles.game, game), eq(userGameProfiles.uid, uid)))
		.limit(1);

	return profile;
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
