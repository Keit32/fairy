export const AVAILABLE_GAMES = ["zzz", "genshin", "hsr"] as const;
export type Game = (typeof AVAILABLE_GAMES)[number];
