import type { SlashCommand } from "@shared/types/commands.js";
import { SlashCommandBuilder } from "discord.js";

export const zzzAddCommand: SlashCommand = {
	data: new SlashCommandBuilder()
		.setName("zzz")
		.setDescription("Commands related to Zenless Zone Zero")
		.addSubcommand((subcommand) =>
			subcommand
				.setName("add")
				.setDescription("Add your ZZZ profile by UID")
				.addUserOption((option) =>
					option.setName("user").setDescription("Target user to add profile"),
				)
				.addStringOption((option) =>
					option
						.setName("uid")
						.setDescription("Target UID to add")
						.setRequired(true),
				),
		),
	async execute(interaction) {
		await interaction.deferReply();
		const subcommand = interaction.options.getSubcommand();

		if (subcommand === "add") {
			interaction.options.getUser("user");
			interaction.options.getString("uid");
		}
	},
};
