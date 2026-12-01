import { getZZZProfile } from "@features/zzz/queries.js";
import { parseZZZUID } from "@features/zzz/utils.js";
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

		const profile = await getZZZProfile(uid);
		const msg = {
			uid: profile.uid,
			region: profile.region,
			nickname: profile.PlayerInfo.SocialDetail.ProfileDetail.Nickname,
			level: profile.PlayerInfo.SocialDetail.ProfileDetail.Level,
			uid2: profile.PlayerInfo.SocialDetail.ProfileDetail.Uid,
			desc: profile.PlayerInfo.SocialDetail.Desc,
		};

		await interaction.editReply({ content: JSON.stringify(msg) });
	},
};
