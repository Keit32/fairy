import { commandExecutionErrorEmbed } from "@config/embeds.js";
import type { CommandsCollection } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";
import { createEmbed } from "@utils/create-embed.js";
import {
	type Interaction,
	type InteractionReplyOptions,
	MessageFlags,
} from "discord.js";
import type { Logger } from "pino";

export async function handleInteraction(
	interaction: Interaction,
	commands: CommandsCollection,
	logger: Logger,
): Promise<void> {
	if (interaction.isAutocomplete()) {
		const command = commands.get(interaction.commandName);
		if (!command?.autocomplete) return;

		try {
			await command.autocomplete(interaction);
		} catch (error) {
			logger.error(
				{
					err: error,
					commandName: interaction.commandName,
					userId: interaction.user.id,
					guildId: interaction.guildId,
				},
				"Failed to handle autocomplete.",
			);
		}
		return;
	}

	if (!interaction.isChatInputCommand()) return;

	const command = commands.get(interaction.commandName);

	if (!command) {
		logger.error(
			{
				commandName: interaction.commandName,
				userId: interaction.user.id,
				guildId: interaction.guildId,
			},
			"No matching command was found.",
		);
		return;
	}

	try {
		await command.execute(interaction);
	} catch (error) {
		logger.error(
			{
				err: error,
				commandName: interaction.commandName,
				userId: interaction.user.id,
				guildId: interaction.guildId,
			},
			"Failed to execute command.",
		);

		const errorMessage =
			error instanceof UserFacingError ? error.message : undefined;

		const errorResponse: InteractionReplyOptions = {
			embeds: [createEmbed(commandExecutionErrorEmbed(errorMessage))],
			flags: MessageFlags.Ephemeral,
			allowedMentions: { parse: [] },
		};

		if (interaction.replied || interaction.deferred) {
			await interaction.followUp(errorResponse);
		} else {
			await interaction.reply(errorResponse);
		}
	}
}
