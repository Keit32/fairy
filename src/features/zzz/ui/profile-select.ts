import { buildProfilePayload } from "@features/zzz/utils.js";
import { UserFacingError } from "@shared/types/users.js";
import {
	ActionRowBuilder,
	type ChatInputCommandInteraction,
	ComponentType,
	MessageFlags,
	StringSelectMenuBuilder,
	StringSelectMenuOptionBuilder,
} from "discord.js";

export type SelectableZZZProfile = {
	uid: string;
	region: string;
};

export const ZZZ_PROFILE_SELECT_ID = "zzz_profile_select";

export function buildZZZProfileSelectRow(
	profiles: readonly SelectableZZZProfile[],
	selectedUid: string,
): ActionRowBuilder<StringSelectMenuBuilder> {
	return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
		new StringSelectMenuBuilder()
			.setCustomId(ZZZ_PROFILE_SELECT_ID)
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
}

export async function presentZZZProfiles(
	interaction: ChatInputCommandInteraction,
	profiles: readonly SelectableZZZProfile[],
	emptyMessage = "No game profiles found!",
): Promise<void> {
	if (profiles.length === 0) {
		throw new UserFacingError(emptyMessage);
	}

	const [firstProfile] = profiles;
	if (!firstProfile) return;

	const initialPayload = await buildProfilePayload(firstProfile.uid);

	if (profiles.length === 1) {
		await interaction.editReply(initialPayload);
		return;
	}

	const message = await interaction.editReply({
		...initialPayload,
		components: [buildZZZProfileSelectRow(profiles, firstProfile.uid)],
	});

	const collector = message.createMessageComponentCollector({
		componentType: ComponentType.StringSelect,
		time: 60_000,
	});

	collector.on("collect", async (selectInteraction) => {
		const chosenUid = selectInteraction.values[0];
		if (!chosenUid) return;

		if (selectInteraction.user.id === interaction.user.id) {
			await selectInteraction.deferUpdate();
			const nextPayload = await buildProfilePayload(chosenUid);

			await selectInteraction.editReply({
				...nextPayload,
				components: [buildZZZProfileSelectRow(profiles, chosenUid)],
			});
			return;
		}

		await selectInteraction.deferReply({ flags: MessageFlags.Ephemeral });
		const nextPayload = await buildProfilePayload(chosenUid);

		await selectInteraction.editReply({
			...nextPayload,
			components: [buildZZZProfileSelectRow(profiles, chosenUid)],
		});
	});

	collector.on("end", async (_collected, reason) => {
		if (reason === "messageDelete") return;
		await interaction.editReply({ components: [] }).catch(() => {});
	});
}
