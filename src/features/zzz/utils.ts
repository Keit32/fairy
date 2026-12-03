import { UserFacingError } from "@shared/types/users.js";
import { getZZZProfile } from "./queries.js";
import {
	ZZZ_UID_REGIONS,
	type ZZZRegion,
	type ZZZUID,
	ZZZUIDSchema,
} from "./types.js";

export function getZZZUIDRegion(uid: ZZZUID): ZZZRegion {
	const prefix = uid.slice(0, 2) as keyof typeof ZZZ_UID_REGIONS;

	return ZZZ_UID_REGIONS[prefix];
}

export function parseZZZUID(uid: ZZZUID) {
	const uidParsed = ZZZUIDSchema.safeParse(uid);

	if (!uidParsed.success) throw new UserFacingError("Wrong UID Format!");

	return uidParsed.data;
}

export async function buildProfilePayload(uid: string) {
	const profile = await getZZZProfile(uid);
	const msg = {
		uid: profile.uid,
		region: profile.region,
		nickname: profile.PlayerInfo.SocialDetail.ProfileDetail.Nickname,
		level: profile.PlayerInfo.SocialDetail.ProfileDetail.Level,
		desc: profile.PlayerInfo.SocialDetail.Desc,
	};
	return { content: JSON.stringify(msg) };
}
