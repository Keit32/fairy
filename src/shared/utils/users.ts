import { FAIRY_MASTER, VOIDHUNTERS_ROLES } from "@config/users.js";
import {
	ADMIN_POSITION_SET,
	type AdminPosition,
	MOD_POSITION_SET,
	type ModPosition,
	type UserPosition,
} from "@shared/types/users.js";
import type { GuildMember } from "discord.js";

export function getUserPosition(member: GuildMember): UserPosition {
	if (member.id === FAIRY_MASTER.id) return "Chief";
	if (VOIDHUNTERS_ROLES.administrator in member.roles) return "Administrator";
	if (VOIDHUNTERS_ROLES.moderator in member.roles) return "Moderator";

	return "User";
}

export function hasAdminPermissions(member: GuildMember) {
	const position = getUserPosition(member);

	return ADMIN_POSITION_SET.has(position as AdminPosition);
}

export function hasModPermissions(member: GuildMember) {
	const position = getUserPosition(member);

	return MOD_POSITION_SET.has(position as ModPosition);
}
