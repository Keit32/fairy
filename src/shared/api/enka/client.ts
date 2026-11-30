import { USER_AGENT } from "@shared/api/config.js";
import axios from "axios";

export const enkaAPI = axios.create({
	baseURL: "https://enka.network/api",
	timeout: 5000,
	headers: {
		"User-Agent": USER_AGENT,
	},
});
