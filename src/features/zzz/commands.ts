import type { CommandsList } from "@shared/types/commands.js";
import { zzzAddCommand } from "./commands/add.js";
import { zzzFindCommand } from "./commands/find.js";

export const zzzCommands: CommandsList = [zzzFindCommand, zzzAddCommand];
