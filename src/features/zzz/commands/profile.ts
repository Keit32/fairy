import { ZZZUIDSchema } from "@features/zzz/types.js";
import type { SlashCommand } from "@shared/types/commands.js";
import { SlashCommandBuilder } from "discord.js";
import { profileAddSubcommand } from "./profile-add.js";
import { profileFindUIDSubcommand } from "./profile-find-uid.js";
import { profileFindUserSubcommand } from "./profile-find-user.js";

export const zzzProfileCommand: SlashCommand = {
	data: new SlashCommandBuilder()
		.setName("zzz")
		.setDescription("Commands related to Zenless Zone Zero")
		.addSubcommandGroup((group) =>
			group
				.setName("profile")
				.setDescription("ZZZ profile related commands")
				.addSubcommand(profileAddSubcommand.data)
				.addSubcommand(profileFindUIDSubcommand.data)
				.addSubcommand(profileFindUserSubcommand.data),
		),
	async execute(interaction) {
		await interaction.deferReply();

		const subcommand = interaction.options.getSubcommand();
		const group = interaction.options.getSubcommandGroup();

		// const user = interaction.options.getUser("user");
		const uid = interaction.options.getString("uid");
		const uidParsed = ZZZUIDSchema.safeParse(uid);

		if (group === "profile" && subcommand === "find-uid") {
			if (!uidParsed.success) throw new Error("Wrong UID Format!");

			profileFindUIDSubcommand.execute(interaction, uidParsed.data);
		}
	},
};
