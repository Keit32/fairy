import type { EmbedOptions } from "@shared/types/embeds.js";
import type { PingInfo } from "./types/ping.js";

export const pingCommandEmbed = (pingInfo: PingInfo): EmbedOptions => ({
	color: pingInfo.color,
	title: "FAIRY // SYSTEM DIAGNOSTICS",
	description:
		"Diagnostic request processed. Calculating network signal degradation and compute overhead...",
	fields: [
		{
			title: "NETWORK LATENCY",
			description: `\`\`\`yaml\nRoundtrip : ${pingInfo.roundtripLatency}ms\nWS Gateway: ${pingInfo.wsPing}ms\n\`\`\``,
			inline: true,
		},
		{
			title: "SYSTEM OVERHEAD",
			description: `\`\`\`yaml\nHeap Usage: ${pingInfo.memoryUsage} MB\nStatus    : ${pingInfo.systemStatus}\n\`\`\``,
			inline: true,
		},
		{
			title: "CALCULATED EVALUATION",
			description: pingInfo.calculatedEvaluation,
			inline: false,
		},
	],
});
