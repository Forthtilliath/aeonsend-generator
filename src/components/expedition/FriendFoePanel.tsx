import type { Battle } from "../../types";
import { FriendFoeItem } from "../boxes/FriendFoeList";

/** Ami et ennemi tirés pour un affrontement ; rien si le réglage est coupé. */
export const FriendFoePanel = ({
	friend,
	foe,
}: Pick<Battle, "friend" | "foe">) =>
	friend || foe ? (
		<section className="mb-5">
			<h3 className="rune-title text-base mb-1">Ami et ennemi</h3>
			<p className="text-sm text-bone-400 font-lore italic mb-3">
				Un appui déplie le plateau.
			</p>
			<div className="grid gap-2 sm:grid-cols-2 sm:items-start">
				{friend && <FriendFoeItem friendFoe={friend} />}
				{foe && <FriendFoeItem friendFoe={foe} />}
			</div>
		</section>
	) : null;
