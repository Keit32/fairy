import type { ButtonsList } from "@shared/types/buttons.js";
import type { ButtonInteraction } from "discord.js";

const handleVerification = async (_interaction: ButtonInteraction) => {
	console.log("verification:verify");
};
const handleCancellation = async (_interaction: ButtonInteraction) => {
	console.log("verification:cancel");
};

export const verificationButtons: ButtonsList = [
	{
		customId: "verification:verify",
		execute: handleVerification,
	},
	{
		customId: "verification:cancel",
		execute: handleCancellation,
	},
];
