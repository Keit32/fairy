import type { SlashSubcommand } from "@shared/types/commands.js";

export const profileAddSubcommand: SlashSubcommand = {
	data: (subcommand) =>
		subcommand
			.setName("add")
			.setDescription("Add your ZZZ profile by UID")
			.addStringOption((option) =>
				option
					.setName("uid")
					.setDescription("Target UID to add")
					.setRequired(true),
			)
			.addUserOption((option) =>
				option.setName("user").setDescription("Target user to add profile"),
			),
	async execute(_interaction) {},
};
