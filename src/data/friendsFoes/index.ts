import type { FriendFoe } from "../../types";
import * as wave8 from "./wave8";
import * as wave9 from "./wave9";

/** Fichiers d'amis et d'ennemis, un par vague (chemin depuis src/data). */
export const FRIEND_FOE_FILES: Record<
	string,
	{ friends: FriendFoe[]; foes: FriendFoe[] }
> = {
	"friendsFoes/wave8.ts": wave8,
	"friendsFoes/wave9.ts": wave9,
};

const files = Object.values(FRIEND_FOE_FILES);

/** Amis officiels, rangés par vague puis boîte. */
export const allFriends: FriendFoe[] = files.flatMap((file) => file.friends);

/** Ennemis officiels, rangés par vague puis boîte. */
export const allFoes: FriendFoe[] = files.flatMap((file) => file.foes);
