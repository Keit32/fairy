import { buildProfilePayload } from "@features/zzz/utils.js";
import { UserFacingError } from "@shared/types/users.js";
import {
	ActionRowBuilder,
	type ChatInputCommandInteraction,
	ComponentType,
	type Message,
	MessageFlags,
	StringSelectMenuBuilder,
	type StringSelectMenuInteraction,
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

function attachProfileCollector(
	targetMessage: Message,
	profiles: readonly SelectableZZZProfile[],
	options: {
		ownerId?: string;
		spawnEphemeralForOthers: boolean;
		onExpire: () => Promise<void>;
	},
): void {
	const collector = targetMessage.createMessageComponentCollector({
		componentType: ComponentType.StringSelect,
		time: 60_000,
		...(options.ownerId
			? {
					filter: (i: StringSelectMenuInteraction) =>
						i.user.id === options.ownerId,
				}
			: {}),
	});

	collector.on("collect", async (selectInteraction) => {
		const chosenUid = selectInteraction.values[0];
		if (!chosenUid) return;

		if (
			!options.spawnEphemeralForOthers ||
			selectInteraction.user.id === options.ownerId
		) {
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

		const ephemeralMessage = await selectInteraction.editReply({
			...nextPayload,
			components: [buildZZZProfileSelectRow(profiles, chosenUid)],
		});

		attachProfileCollector(ephemeralMessage, profiles, {
			ownerId: selectInteraction.user.id,
			spawnEphemeralForOthers: false,
			onExpire: async () => {
				await selectInteraction.editReply({ components: [] }).catch(() => {});
			},
		});
	});

	collector.on("end", async (_collected, reason) => {
		if (reason === "messageDelete") return;
		await options.onExpire();
	});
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

	attachProfileCollector(message, profiles, {
		ownerId: interaction.user.id,
		spawnEphemeralForOthers: true,
		onExpire: async () => {
			await interaction.editReply({ components: [] }).catch(() => {});
		},
	});
}
