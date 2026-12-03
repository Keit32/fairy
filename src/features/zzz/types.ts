import z from "zod";

export const ZZZ_UID_REGIONS = {
	"10": "America",
	"13": "Asia",
	"15": "Europe",
	"17": "TW_HK_MC",
} as const;

export const ZZZUIDSchema = z
	.string()
	.trim()
	.regex(/^\d{10}$/)
	.refine(
		(value) =>
			Object.keys(ZZZ_UID_REGIONS).some((prefix) => value.startsWith(prefix)),
		{
			message: "Invalid ZZZ UID prefix",
		},
	);

export type ZZZUID = z.infer<typeof ZZZUIDSchema>;
export type ZZZRegion = (typeof ZZZ_UID_REGIONS)[keyof typeof ZZZ_UID_REGIONS];
