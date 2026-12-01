import { getZZZUIDRegion, parseZZZUID } from "@features/zzz/utils.js";
import { getOrCreateUser, insertGameProfile } from "@shared/db/queries.js";
import type { SlashSubcommand } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";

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
	async execute(interaction) {
		const user = interaction.options.getUser("user");

		const uidOption = interaction.options.getString("uid");
		if (!uidOption) throw new UserFacingError("UID is a required parameter!");
		const uid = parseZZZUID(uidOption);

		if (user) {
			const dbUser = await getOrCreateUser({ discordId: user.id });

			await insertGameProfile({
				userId: dbUser.id,
				game: "zzz",
				uid,
				region: getZZZUIDRegion(uid),
			});

			await interaction.editReply({
				content: "You successfully added your game profile!",
			});
		} else throw new Error("Not implemented");
	},
};
