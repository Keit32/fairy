import type { SlashCommand } from "@shared/types/commands.js";
import { SlashCommandBuilder } from "discord.js";

export const zzzFindUserCommand: SlashCommand = {
	data: new SlashCommandBuilder()
		.setName("zzz")
		.setDescription("Commands related to Zenless Zone Zero")
		.addSubcommandGroup((group) =>
			group
				.setName("find")
				.setDescription("Find ZZZ players")
				.addSubcommand((subcommand) =>
					subcommand
						.setName("uid")
						.setDescription("Find discord user by UID")
						.addStringOption((option) =>
							option
								.setName("uid")
								.setDescription("Target UID for search")
								.setRequired(true),
						),
				)
				.addSubcommand((subcommand) =>
					subcommand
						.setName("user")
						.setDescription("Find ZZZ profile by Discord user")
						.addUserOption((option) =>
							option
								.setName("user")
								.setDescription("Target user for search")
								.setRequired(true),
						),
				),
		),
	async execute(interaction) {
		await interaction.deferReply();

		const group = interaction.options.getSubcommandGroup();
		const subcommand = interaction.options.getSubcommand();

		if (group === "find" && subcommand === "uid") {
		}
	},
};
