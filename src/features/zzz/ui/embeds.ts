import { ZZZ_URLS } from "@features/zzz/config.js";
import { FAIRY_URLS } from "@shared/config/config.js";
import type { EmbedOptions } from "@shared/types/embeds.js";

export const UIDVerificationEmbeds = (
	token: string,
	uid: string,
	region: string,
	expiresAt: Date,
): EmbedOptions[] => {
	const expirationTimestamp = Math.floor(expiresAt.getTime() / 1000);

	return [
		// Main verification embed
		{
			author: {
				name: "FAIRY // GAME PROFILE MANAGEMENT",
				iconURL: FAIRY_URLS.fairyIconUrl,
			},
			title: "Identity Verification",
			description:
				"An account-linking request requires your authorization.\n" +
				"Follow the instructions below to verify ownership of your game profile.\n\n" +
				"**TARGET PROFILE**",
			fields: [
				{
					title: "UID",
					description: `\`${uid}\``,
					inline: true,
				},
				{
					title: "SERVER",
					description: `\`${region}\``,
					inline: true,
				},
				{
					title: "AUTHORIZATION CODE",
					description:
						`\`\`\`\n${token}\n\`\`\`\n` +
						"Copy this code into your in-game profile signature.",
					inline: false,
				},
				{
					title: "EXPIRES",
					description:
						`<t:${expirationTimestamp}:R> · ` + `<t:${expirationTimestamp}:t>`,
					inline: false,
				},
			],
		},

		// Step 1
		{
			title: "Step 1 — Open More Options",
			description:
				"Open your in-game main menu and select **More Options** " +
				"on your profile page.",
			imageURL: ZZZ_URLS.verificationStepOneUrl,
		},

		// Step 2
		{
			title: "Step 2 — Update Your Signature",
			description:
				"Select **Edit Signature** and replace your current signature " +
				`with the authorization code shown above.\n\n` +
				"Then open **Social Media Settings**.",
			imageURL: ZZZ_URLS.verificationStepTwoUrl,
		},

		// Step 3
		{
			title: "Step 3 — Enable Public Information",
			description:
				"Make sure **Make Info Public** is switched **ON**. " +
				"Otherwise, FAIRY may not be able to retrieve your updated profile.",
			imageURL: ZZZ_URLS.verificationStepThreeUrl,
		},

		// Final instructions
		{
			title: "Profile Update Delay",
			description:
				"Your profile changes may not become visible immediately.\n\n" +
				"If you want to refresh your profile, **log out of the game** " +
				"and let the profile data update. Alternatively, wait approximately " +
				"**5 minutes** before attempting verification again.\n\n" +
				"Once your profile has updated, press **Verify** below.",
		},
	];
};
