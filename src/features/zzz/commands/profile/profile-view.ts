import { presentZZZProfiles } from "@features/zzz/ui/profile-select.js";
import { buildProfilePayload, parseZZZUID } from "@features/zzz/utils.js";
import { getGameProfilesByUser, getOrCreateUser } from "@shared/db/queries.js";
import type { SlashSubcommand } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";

export const profileViewSubcommand: SlashSubcommand = {
	data: (subcommand) =>
		subcommand
			.setName("view")
			.setDescription("Check your ZZZ profile")
			.addStringOption((option) =>
				option
					.setName("uid")
					.setDescription("Target UID for search")
					.setAutocomplete(true),
			),
	async execute(interaction) {
		const dbUser = await getOrCreateUser({ discordId: interaction.user.id });
		const profiles = await getGameProfilesByUser(dbUser.id, "zzz");

		if (profiles.length === 0)
			throw new UserFacingError("No game profiles found!");

		const uidOption = interaction.options.getString("uid");

		if (uidOption) {
			const uid = parseZZZUID(uidOption);

			const matched = profiles.find((p) => p.uid === uid);
			if (!matched) {
				throw new UserFacingError("That UID is not linked to your account!");
			}

			const payload = await buildProfilePayload(matched.uid);
			await interaction.editReply(payload);

			return;
		}

		await presentZZZProfiles(interaction, profiles);
	},
	async autocomplete(interaction) {
		const focused = interaction.options.getFocused();
		const dbUser = await getOrCreateUser({ discordId: interaction.user.id });
		const profiles = await getGameProfilesByUser(dbUser.id, "zzz");

		const filtered = profiles
			.filter((p) => p.uid.startsWith(focused))
			.slice(0, 25);

		await interaction.respond(
			filtered.map((p) => ({
				name: `${p.uid} (${p.region})`,
				value: p.uid,
			})),
		);
	},
};
