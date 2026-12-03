import type { ButtonsCollection } from "@shared/types/buttons.js";
import { type ButtonInteraction, MessageFlags } from "discord.js";

export async function handleButtonInteraction(
	interaction: ButtonInteraction,
	buttons: ButtonsCollection,
): Promise<void> {
	const handler = buttons.get(interaction.customId);

	if (!handler) {
		await interaction.reply({
			content: "Unknown button.",
			flags: MessageFlags.Ephemeral,
		});
		return;
	}

	await handler(interaction);
	return;
}
