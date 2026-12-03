import { presentZZZProfiles } from "@features/zzz/ui/profile-select.js";
import { getGameProfilesByUser, getUser } from "@shared/db/queries.js";
import type { SlashSubcommand } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";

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
	async execute(interaction) {
		const user = interaction.options.getUser("user");
		if (!user) throw new UserFacingError("User is a required parameter!");

		const dbUser = await getUser(user.id);
		if (!dbUser) {
			throw new UserFacingError("No game profiles found for this user!");
		}

		const profiles = await getGameProfilesByUser(dbUser.id, "zzz");

		await presentZZZProfiles(
			interaction,
			profiles,
			"No game profiles found for this user!",
		);
	},
};
