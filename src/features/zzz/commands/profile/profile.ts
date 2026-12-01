import type { SlashCommand, SlashSubcommand } from "@shared/types/commands.js";
import { SlashCommandBuilder } from "discord.js";
import { profileAddSubcommand } from "./profile-add.js";
import { profileFindUIDSubcommand } from "./profile-find-uid.js";
import { profileFindUserSubcommand } from "./profile-find-user.js";
import { profileViewSubcommand } from "./profile-view.js";

const subcommands: Record<string, SlashSubcommand> = {
	"profile:view": profileViewSubcommand,
	"profile:add": profileAddSubcommand,
	"profile:find-uid": profileFindUIDSubcommand,
	"profile:find-user": profileFindUserSubcommand,
};

export const zzzProfileCommand: SlashCommand = {
	data: new SlashCommandBuilder()
		.setName("zzz")
		.setDescription("Commands related to Zenless Zone Zero")
		.addSubcommandGroup((group) => {
			group.setName("profile").setDescription("ZZZ profile related commands");

			for (const subcommand of Object.values(subcommands))
				group.addSubcommand(subcommand.data);

			return group;
		}),
	async execute(interaction) {
		await interaction.deferReply();

		const group = interaction.options.getSubcommandGroup();
		const subcommand = interaction.options.getSubcommand();
		const key = group ? `${group}:${subcommand}` : subcommand;
		const handler = subcommands[key];

		if (!handler) {
			throw new Error(`Unhandled subcommand: ${group}/${subcommand}`);
		}

		await handler.execute(interaction);
	},
	async autocomplete(interaction) {
		const group = interaction.options.getSubcommandGroup();
		const subcommand = interaction.options.getSubcommand();
		const key = group ? `${group}:${subcommand}` : subcommand;
		const handler = subcommands[key];

		await handler?.autocomplete?.(interaction);
	},
};
