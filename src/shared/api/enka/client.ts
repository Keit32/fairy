import { USER_AGENT } from "@shared/api/config.js";
import axios from "axios";

export const ENKA_ERROR_MESSAGES = {
	wrong_uid: "This UID has an invalid format for Zenless Zone Zero.",
	not_found: "No player with this UID was found.",
	profile_unavailable:
		"The player exists, but their profile is currently unavailable.",
	maintenance:
		"Zenless Zone Zero is currently under maintenance. Try again later.",
	upstream_busy: "The game servers are currently busy. Please try again later.",
	upstream_fail: "Failed to retrieve the game profile. Please try again later.",
	upstream_timeout:
		"The game servers did not respond in time. Please try again later.",
} as const satisfies Record<string, string>;

type EnkaErrorCode = keyof typeof ENKA_ERROR_MESSAGES;

export function isEnkaErrorCode(code: string): code is EnkaErrorCode {
	return Object.hasOwn(ENKA_ERROR_MESSAGES, code);
}

export const enkaAPI = axios.create({
	baseURL: "https://enka.network/api",
	timeout: 5000,
	headers: {
		"User-Agent": USER_AGENT,
	},
});
