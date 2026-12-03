import { randomInt } from "node:crypto";
import { getZZZProfile } from "@features/zzz/queries.js";
import { UIDVerificationEmbeds } from "@features/zzz/ui/embeds.js";
import { profilyVerifyRow } from "@features/zzz/ui/profile-verify.js";
import { getZZZUIDRegion, parseZZZUID } from "@features/zzz/utils.js";
import {
	getOrCreatePendingVerification,
	getOrCreateUser,
	// insertGameProfile,
} from "@shared/db/queries.js";
import type { SlashSubcommand } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";
// import { hasAdminPermissions } from "@shared/utils/users.js";
import type { GuildMember } from "discord.js";
import { createEmbed } from "@/shared/utils/create-embed.js";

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
		const member = interaction.member as GuildMember | null;
		if (!member) throw new Error("No interaction member found");

		const user = interaction.options.getUser("user");

		const uidOption = interaction.options.getString("uid");
		if (!uidOption) throw new UserFacingError("UID is a required parameter!");
		const uid = parseZZZUID(uidOption);

		await getZZZProfile(uid);

		// if (hasAdminPermissions(member)) {
		// 	const targetUser = user !== null ? user : interaction.user;
		// 	const dbUser = await getOrCreateUser({ discordId: targetUser.id });

		// 	await insertGameProfile({
		// 		userId: dbUser.id,
		// 		game: "zzz",
		// 		uid,
		// 		region: getZZZUIDRegion(uid),
		// 	});

		// 	const replyMessage = user
		// 		? `You successfully added game profile to user <@${user.id}>`
		// 		: "You successfully added your game profile!";

		// 	await interaction.editReply({
		// 		content: replyMessage,
		// 		allowedMentions: { parse: [] },
		// 	});

		// 	return;
		// }

		if (user && user.id !== interaction.user.id)
			throw new UserFacingError(
				"You don't have a permission to add game profile to another user!",
			);

		const dbUser = await getOrCreateUser({ discordId: interaction.user.id });

		const token = `FAIRY-${randomInt(0, 1_000_000).toString().padStart(6, "0")}`;
		const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

		const verification = await getOrCreatePendingVerification({
			userId: dbUser.id,
			game: "zzz",
			uid,
			region: getZZZUIDRegion(uid),
			token,
			expiresAt: expiresAt,
		});

		const verificationEmbeds = UIDVerificationEmbeds(
			verification.token,
			verification.uid,
			verification.region,
			verification.expiresAt,
		);

		await interaction.editReply({
			embeds: verificationEmbeds.map((options) => createEmbed(options)),
			components: [profilyVerifyRow],
		});
	},
};
