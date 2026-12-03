import type { EmbedOptions } from "@/shared/types/embeds.js";
import { FAIRY_COLORS } from "./config.js";

export const commandExecutionErrorEmbed = (
	errorMsg: string = "There was an error while executing this command!",
): EmbedOptions => ({
	title: "FAIRY // COMMAND_EXECUTION_ERROR",
	description: errorMsg,
	color: FAIRY_COLORS.critical,
	timestamp: new Date(),
});
