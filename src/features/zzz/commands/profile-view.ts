import { buildProfilePayload, parseZZZUID } from "@features/zzz/utils.js";
import { getGameProfilesByUser, getOrCreateUser } from "@shared/db/queries.js";
import type { SlashSubcommand } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";
import {
	ActionRowBuilder,
	ComponentType,
	StringSelectMenuBuilder,
	StringSelectMenuOptionBuilder,
} from "discord.js";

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

		const [firstProfile] = profiles;
		if (!firstProfile) return;

		const initialPayload = await buildProfilePayload(firstProfile.uid);

		if (profiles.length === 1) {
			await interaction.editReply(initialPayload);
			return;
		}

		const buildSelectRow = (selectedUid: string) =>
			new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
				new StringSelectMenuBuilder()
					.setCustomId("zzz_profile_select")
					.setPlaceholder("Switch ZZZ profile")
					.addOptions(
						profiles.slice(0, 25).map((p) =>
							new StringSelectMenuOptionBuilder()
								.setLabel(`${p.uid} (${p.region})`)
								.setValue(p.uid)
								.setDefault(p.uid === selectedUid),
						),
					),
			);

		const message = await interaction.editReply({
			...initialPayload,
			components: [buildSelectRow(firstProfile.uid)],
		});

		const collector = message.createMessageComponentCollector({
			componentType: ComponentType.StringSelect,
			time: 60_000,
			filter: (i) => i.user.id === interaction.user.id,
		});

		collector.on("collect", async (selectInteraction) => {
			const chosenUid = selectInteraction.values[0];
			if (!chosenUid) return;

			await selectInteraction.deferUpdate();
			const nextPayload = await buildProfilePayload(chosenUid);

			await selectInteraction.editReply({
				...nextPayload,
				components: [buildSelectRow(chosenUid)],
			});
		});

		collector.on("end", async () => {
			await interaction.editReply({ components: [] }).catch(() => {});
		});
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
