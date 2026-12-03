import {
	ENKA_ERROR_MESSAGES,
	enkaAPI,
	isEnkaErrorCode,
} from "@shared/api/enka/client.js";
import { UserFacingError } from "@shared/types/users.js";
import { isAxiosError } from "axios";
import type { ZZZUID } from "./types.js";

interface GetZZZProfileResponse {
	PlayerInfo: PlayerInfo;
	uid: string;
	ttl: number;
	region: string;
}

export interface PlayerInfo {
	ShowcaseDetail: ShowcaseDetail;
	SocialDetail: SocialDetail;
}

export interface ShowcaseDetail {
	AvatarList: AvatarList[];
}

export interface AvatarList {
	Id: number;
	Level: number;
	PromotionLevel: number;
	Exp: number;
	SkinId: number;
	UpgradeId: number;
	TalentLevel: number;
	CoreSkillEnhancement: number;
	WeaponUid: number;
	ClaimedRewardList: number[];
	TalentToggleList: boolean[];
	SkillLevelList: SkillLevelList[];
	EquippedList: EquippedList[];
	ObtainmentTimestamp: number;
	IsFavorite: boolean;
	IsUpgradeUnlocked: boolean;
	WeaponEffectState: number;
	Weapon: Weapon;
}

export interface SkillLevelList {
	Level: number;
	Index: number;
}

export interface EquippedList {
	Slot: number;
	Equipment: Equipment;
}

export interface Equipment {
	Id: number;
	Level: number;
	Uid: number;
	Exp: number;
	BreakLevel: number;
	MainPropertyList: MainPropertyList[];
	RandomPropertyList: RandomPropertyList[];
	IsAvailable: boolean;
	IsLocked: boolean;
	IsTrash: boolean;
}

export interface MainPropertyList {
	PropertyId: number;
	PropertyLevel: number;
	PropertyValue: number;
}

export interface RandomPropertyList {
	PropertyId: number;
	PropertyLevel: number;
	PropertyValue: number;
}

export interface Weapon {
	Id: number;
	Level: number;
	Uid: number;
	Exp: number;
	BreakLevel: number;
	UpgradeLevel: number;
	IsAvailable: boolean;
	IsLocked: boolean;
}

export interface SocialDetail {
	Desc: string;
	MedalList: MedalList[];
	ProfileDetail: ProfileDetail;
}

export interface MedalList {
	Value: number;
	MedalType: number;
	MedalIcon: number;
}

export interface ProfileDetail {
	AvatarId: number;
	Level: number;
	Uid: number;
	ProfileId: number;
	Title: number;
	PlatformType: number;
	CallingCardId: number;
	Nickname: string;
	TitleInfo: TitleInfo;
}

export interface TitleInfo {
	Title: number;
	FullTitle: number;
	Args: string[];
	HDFGAJOLJNM: unknown[];
}

export async function getZZZProfile(uid: ZZZUID) {
	try {
		const response = await enkaAPI.get<GetZZZProfileResponse>(
			`/zzz/uid/${uid}`,
		);

		return response.data;
	} catch (error: unknown) {
		if (!isAxiosError<{ code?: string }>(error)) {
			throw error;
		}

		const code = error.response?.data?.code;

		if (code && isEnkaErrorCode(code)) {
			throw new UserFacingError(ENKA_ERROR_MESSAGES[code]);
		}

		switch (error.response?.status) {
			case 404:
				// Cannot distinguish not_found from profile_unavailable
				// without the API's error code.
				throw new UserFacingError(
					"The requested player profile could not be retrieved.",
				);

			case 424:
				throw new UserFacingError(ENKA_ERROR_MESSAGES.maintenance);

			case 429:
				throw new UserFacingError(ENKA_ERROR_MESSAGES.upstream_busy);

			case 500:
				throw new UserFacingError(ENKA_ERROR_MESSAGES.upstream_fail);

			case 503:
				throw new UserFacingError(
					"FAIRY is temporarily experiencing internal issues. Please try again later.",
				);

			case 504:
				throw new UserFacingError(ENKA_ERROR_MESSAGES.upstream_timeout);

			default:
				// Axios timeout without an HTTP response.
				if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
					throw new UserFacingError(ENKA_ERROR_MESSAGES.upstream_timeout);
				}

				// Preserve unexpected errors for your global error handler.
				throw error;
		}
	}
}
