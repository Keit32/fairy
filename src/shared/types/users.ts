import { z } from "zod";

const MAX_SNOWFLAKE = 18446744073709551615n;

export const USER_POSITIONS = [
	"Chief",
	"Administrator",
	"Moderator",
	"User",
] as const;

export type UserPosition = (typeof USER_POSITIONS)[number];

export const ADMIN_POSITIONS = ["Chief", "Administrator"] as const;
export type AdminPosition = (typeof ADMIN_POSITIONS)[number];
export const ADMIN_POSITION_SET = new Set<AdminPosition>(ADMIN_POSITIONS);

export const MOD_POSITIONS = ["Chief", "Administrator", "Moderator"] as const;
export type ModPosition = (typeof MOD_POSITIONS)[number];
export const MOD_POSITION_SET = new Set<ModPosition>(MOD_POSITIONS);

export const discordIdSchema = z
	.string()
	.regex(/^\d{17,20}$/, "Must be a 17-20 digit numeric string")
	.refine((val) => {
		try {
			const id = BigInt(val);
			return id > 0n && id <= MAX_SNOWFLAKE;
		} catch {
			return false;
		}
	}, "Invalid 64-bit Discord Snowflake");

export type DiscordId = z.infer<typeof discordIdSchema>;

export class UserFacingError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "UserFacingError";
	}
}
