import type {
	ChatInputCommandInteraction,
	Collection,
	SlashCommandBuilder,
	SlashCommandOptionsOnlyBuilder,
	SlashCommandSubcommandBuilder,
	SlashCommandSubcommandsOnlyBuilder,
} from "discord.js";

export type SlashCommandData =
	| SlashCommandBuilder
	| SlashCommandOptionsOnlyBuilder
	| SlashCommandSubcommandsOnlyBuilder;

export type SlashCommand = {
	data: SlashCommandData;
	execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
};

export type SlashSubcommand<T extends unknown[] = []> = {
	data: (
		subcommand: SlashCommandSubcommandBuilder,
	) => SlashCommandSubcommandBuilder;
	execute: (
		interaction: ChatInputCommandInteraction,
		...args: T
	) => Promise<void>;
};

export type CommandsCollection = Collection<string, SlashCommand>;
export type CommandsList = readonly SlashCommand[];
