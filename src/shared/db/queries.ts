import { db } from "./index.js";
import { userGameUids } from "./schema.js";

export async function getGameProfile() {
	await db.select().from(userGameUids);
}
