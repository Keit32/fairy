import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

export const profilyVerifyRow =
	new ActionRowBuilder<ButtonBuilder>().addComponents(
		new ButtonBuilder()
			.setCustomId("verification:verify")
			.setLabel("Verify")
			.setStyle(ButtonStyle.Success),

		new ButtonBuilder()
			.setCustomId("verification:cancel")
			.setLabel("Cancel")
			.setStyle(ButtonStyle.Secondary),
	);
