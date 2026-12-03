import "dotenv/config";
import { createRequire } from "node:module";
import process from "node:process";
import { z } from "zod";

interface PackageJson {
	version?: string;
}

const require = createRequire(import.meta.url);
const pkg = require("@/../package.json") as PackageJson;
export const pkg_version = pkg.version ?? "0.1.0";

const envSchema = z.object({
	ENVIRONMENT: z.enum(["development", "production"]).default("development"),
	DISCORD_TOKEN: z.string().min(1),
	CLIENT_ID: z.string().min(1),
	GUILD_ID: z.string().min(1),
	DATABASE_URL: z.string().min(1),
});

export const env = envSchema.parse(process.env);
