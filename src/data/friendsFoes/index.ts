import type { FriendFoe } from "../../types";
import { foes as creationFoes } from "../creations/foes";
import { friends as creationFriends } from "../creations/friends";
import * as wave8 from "./wave8";
import * as wave9 from "./wave9";

/**
 * Fichiers d'amis et d'ennemis, un par vague, puis les créations (chemin
 * depuis src/data).
 */
export const FRIEND_FOE_FILES: Record<
	string,
	{ friends: FriendFoe[]; foes: FriendFoe[] }
> = {
	"friendsFoes/wave8.ts": wave8,
	"friendsFoes/wave9.ts": wave9,
	"creations/": { friends: creationFriends, foes: creationFoes },
};

const files = Object.values(FRIEND_FOE_FILES);

/** Amis officiels puis créations, rangés par vague puis boîte. */
export const allFriends: FriendFoe[] = files.flatMap((file) => file.friends);

/** Ennemis officiels puis créations, rangés par vague puis boîte. */
export const allFoes: FriendFoe[] = files.flatMap((file) => file.foes);
