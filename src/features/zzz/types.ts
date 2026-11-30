import z from "zod";

export const ZZZ_UID_PREFIXES = ["10", "13", "15", "17"] as const;

export const ZZZUIDSchema = z
	.string()
	.trim()
	.length(10)
	.regex(/^\d{10}$/)
	.refine(
		(value) => ZZZ_UID_PREFIXES.some((prefix) => value.startsWith(prefix)),
		{
			message: "Invalid ZZZ UID prefix",
		},
	);

export type ZZZUID = z.infer<typeof ZZZUIDSchema>;
