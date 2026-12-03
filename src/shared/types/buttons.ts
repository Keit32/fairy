import type { ButtonInteraction, Collection } from "discord.js";

export type ButtonHandler = (interaction: ButtonInteraction) => Promise<void>;

export type ButtonDefinition = {
	customId: string;
	execute: ButtonHandler;
};

export type ButtonsCollection = Collection<string, ButtonHandler>;
export type ButtonsList = readonly ButtonDefinition[];
