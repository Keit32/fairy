import { getZZZProfile } from "@features/zzz/queries.js";
import type { SlashSubcommand } from "@shared/types/commands.js";

export const profileFindUIDSubcommand: SlashSubcommand<[string]> = {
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
	async execute(interaction, uid) {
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
