import type { Battle, FriendFoe, FriendFoeKind } from "../../types";
import { FriendFoeList } from "../boxes/FriendFoeList";

interface FriendFoePanelProps extends Pick<Battle, "friend" | "foe"> {
	onReroll?: (kind: FriendFoeKind) => void;
}

/** Ami et ennemi tirés pour un affrontement ; rien si le réglage est coupé. */
export const FriendFoePanel = ({
	friend,
	foe,
	onReroll,
}: FriendFoePanelProps) => {
	const items = [friend, foe].filter((item): item is FriendFoe => !!item);
	return items.length > 0 ? (
		<section className="mb-5">
			<h3 className="rune-title text-base mb-1">Ami et ennemi</h3>
			<p className="text-sm text-bone-400 font-lore italic mb-3">
				Un appui ouvre le plateau et ses cartes.
			</p>
			<FriendFoeList
				items={items}
				// Révélée avec l'affrontement (data-revealed de BattleCard).
				itemClassName="anim-rise"
				onReroll={onReroll && ((item) => onReroll(item.kind))}
			/>
		</section>
	) : null;
};
