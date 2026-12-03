import { pkg_version } from "./env.js";

export const FAIRY_COLORS = {
	primary: "#00A2FF" as const,
	warning: "#FFB000" as const,
	critical: "#FF2E55" as const,
};

export const FAIRY_STRINGS = {
	footerText: `Fairy v${pkg_version}`,
};

export const ASSETS_URL =
	"https://raw.githubusercontent.com/Keit32/fairy/main/src/assets";

export const FAIRY_URLS = {
	fairyIconUrl: `${ASSETS_URL}/NPC_Fairy.webp`,
};
