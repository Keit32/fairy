import { z } from "zod";

const MAX_SNOWFLAKE = 18446744073709551615n;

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
