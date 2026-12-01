import type { SlashCommand } from "@shared/types/commands.js";
import { SlashCommandBuilder } from "discord.js";
import { profileAddSubcommand } from "./profile-add.js";
import { profileFindUIDSubcommand } from "./profile-find-uid.js";
import { profileFindUserSubcommand } from "./profile-find-user.js";
import { profileViewSubcommand } from "./profile-view.js";

export const zzzProfileCommand: SlashCommand = {
	data: new SlashCommandBuilder()
		.setName("zzz")
		.setDescription("Commands related to Zenless Zone Zero")
		.addSubcommandGroup((group) =>
			group
				.setName("profile")
				.setDescription("ZZZ profile related commands")
				.addSubcommand(profileViewSubcommand.data)
				.addSubcommand(profileAddSubcommand.data)
				.addSubcommand(profileFindUIDSubcommand.data)
				.addSubcommand(profileFindUserSubcommand.data),
		),
	async execute(interaction) {
		await interaction.deferReply();

		const subcommand = interaction.options.getSubcommand();
		const group = interaction.options.getSubcommandGroup();

		if (group === "profile" && subcommand === "view") {
			await profileViewSubcommand.execute(interaction);
		} else if (group === "profile" && subcommand === "add") {
			await profileAddSubcommand.execute(interaction);
		} else if (group === "profile" && subcommand === "find-uid") {
			await profileFindUIDSubcommand.execute(interaction);
		}
	},
	async autocomplete(interaction) {
		const group = interaction.options.getSubcommandGroup();
		const subcommand = interaction.options.getSubcommand();

		if (group === "profile" && subcommand === "view") {
			await profileViewSubcommand.autocomplete?.(interaction);
		}
	},
};
