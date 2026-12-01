import { buildProfilePayload, parseZZZUID } from "@features/zzz/utils.js";
import type { SlashSubcommand } from "@shared/types/commands.js";
import { UserFacingError } from "@/shared/types/users.js";

export const profileFindUIDSubcommand: SlashSubcommand = {
	data: (subcommand) =>
		subcommand
			.setName("find-uid")
			.setDescription("Find discord user by UID")
			.addStringOption((option) =>
				option
					.setName("uid")
					.setDescription("Target UID for search")
					.setRequired(true),
			),
	async execute(interaction) {
		const uidOption = interaction.options.getString("uid");
		if (!uidOption) throw new UserFacingError("UID is a required parameter!");
		const uid = parseZZZUID(uidOption);

		const payload = await buildProfilePayload(uid);

		await interaction.editReply({ content: JSON.stringify(payload) });
	},
};
