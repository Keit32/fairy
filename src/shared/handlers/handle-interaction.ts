import { commandExecutionErrorEmbed } from "@config/embeds.js";
import type { ButtonsCollection } from "@shared/types/buttons.js";
import type { CommandsCollection } from "@shared/types/commands.js";
import { UserFacingError } from "@shared/types/users.js";
import { createEmbed } from "@utils/create-embed.js";
import {
	type Interaction,
	type InteractionReplyOptions,
	MessageFlags,
} from "discord.js";
import type { Logger } from "pino";
import { handleButtonInteraction } from "./handle-button-interaction.js";

export async function handleInteraction(
	interaction: Interaction,
	commands: CommandsCollection,
	buttons: ButtonsCollection,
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

	if (interaction.isButton()) {
		try {
			await handleButtonInteraction(interaction, buttons);
		} catch (error) {
			logger.error(
				{
					err: error,
					customId: interaction.customId,
					userId: interaction.user.id,
					guildId: interaction.guildId,
				},
				"Failed to handle button interaction.",
			);

			if (!interaction.replied && !interaction.deferred) {
				await interaction.reply({
					content: "An unexpected error occurred.",
					flags: MessageFlags.Ephemeral,
				});
			}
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
		const isUserError = error instanceof UserFacingError;

		if (isUserError) {
			logger.warn(
				{
					reason: error.message,
					commandName: interaction.commandName,
					userId: interaction.user.id,
					guildId: interaction.guildId,
				},
				"Command rejected with user-facing error.",
			);
		} else {
			logger.error(
				{
					err: error,
					commandName: interaction.commandName,
					userId: interaction.user.id,
					guildId: interaction.guildId,
				},
				"Failed to execute command.",
			);
		}

		const errorResponse: InteractionReplyOptions = {
			embeds: [
				createEmbed(
					commandExecutionErrorEmbed(isUserError ? error.message : undefined),
				),
			],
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
