import type { CommandsList } from "@/shared/types/commands.js";
import { generalCommands } from "./general/commands.js";
import { zzzCommands } from "./zzz/commands.js";

export const featuresCommands: CommandsList = [
	...generalCommands,
	...zzzCommands,
];
