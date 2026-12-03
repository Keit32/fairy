import type { ButtonsCollection } from "@shared/types/buttons.js";
import { Collection } from "discord.js";
import { featuresButtons } from "@/features/buttons.js";

const allButtons = [...featuresButtons];

export function collectButtons(): ButtonsCollection {
	return new Collection(
		allButtons.map(({ customId, execute }) => [customId, execute]),
	);
}
