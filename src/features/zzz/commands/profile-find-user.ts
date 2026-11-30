import type { SlashSubcommand } from "@/shared/types/commands.js";

export const profileFindUserSubcommand: SlashSubcommand = {
	data: (subcommand) =>
		subcommand
			.setName("find-user")
			.setDescription("Find ZZZ profile by Discord user")
			.addUserOption((option) =>
				option
					.setName("user")
					.setDescription("Target user for search")
					.setRequired(true),
			),
	async execute(_interaction) {},
};
