import { useState } from "react";
import { expandStartingCards, getStartingCards } from "../../data/mageCards";
import type { Mage, MageCard } from "../../types";
import { getTypeLabel } from "../../utils/helpers";
import { MageCardZoom } from "./MageCardZoom";

type Row = "hand" | "deck";

const ROW_TITLES: Record<Row, string> = {
	hand: "Main de départ",
	deck: "Pioche de départ",
};

interface Selection {
	row: Row;
	index: number;
}

/** « 1 en main », « 4 en pioche » : seulement les lignes non nulles. */
const startingTags = (inHand: number, inDeck: number): string[] => [
	...(inHand > 0 ? [`${inHand} en main`] : []),
	...(inDeck > 0 ? [`${inDeck} en pioche`] : []),
];

interface ThumbProps {
	card: MageCard;
	selected: boolean;
	onToggle: () => void;
}

/** Carte réduite à son nom et son type : cinq tiennent de front. */
const MageCardThumb = ({ card, selected, onToggle }: ThumbProps) => (
	<button
		type="button"
		data-type={card.type}
		aria-pressed={selected}
		aria-label={`${card.name} (${getTypeLabel(card.type)}) : ${selected ? "réduire" : "agrandir"}`}
		onClick={onToggle}
		className={`mage-card-thumb ${selected ? "ring-2 ring-aether-300" : ""}`}
	>
		{/* Presque toutes les cartes de départ coûtent 0 : seul un autre coût
		    se signale (Anomalies de Nook). Le grand visuel le montre toujours. */}
		{!!card.cost && <span className="mage-card-thumb__cost">{card.cost}</span>}
		<span className="mage-card-thumb__panel">
			<span className="mage-card-thumb__name">{card.name}</span>
		</span>
		<span className="mage-card-thumb__type">{getTypeLabel(card.type)}</span>
	</button>
);

/**
 * Main et pioche de départ, cinq cartes de front chacune et dans l'ordre du
 * plateau. Un appui agrandit une carte sous les deux rangées.
 */
export const MageStartingCards = ({ mage }: { mage: Mage }) => {
	const [selected, setSelected] = useState<Selection | null>(null);
	const rows: Record<Row, MageCard[]> = {
		hand: expandStartingCards(mage, mage.startingHand),
		deck: expandStartingCards(mage, mage.startingDeck),
	};
	const zoomed = selected ? rows[selected.row][selected.index] : undefined;
	const counts = zoomed
		? getStartingCards(mage).find(({ card }) => card === zoomed)
		: undefined;

	if (rows.hand.length + rows.deck.length === 0) return null;

	return (
		<section className="space-y-3">
			{(Object.keys(ROW_TITLES) as Row[]).map((row) => (
				<div key={row} className="space-y-1.5">
					<h5 className="text-center text-xs uppercase tracking-[0.2em] text-bone-400">
						{ROW_TITLES[row]}
					</h5>
					<div className="grid grid-cols-5 gap-1.5 sm:gap-2">
						{rows[row].map((card, index) => {
							const isSelected =
								selected?.row === row && selected.index === index;
							return (
								<MageCardThumb
									// biome-ignore lint/suspicious/noArrayIndexKey: exemplaires identiques, rangée fixe
									key={index}
									card={card}
									selected={isSelected}
									onToggle={() =>
										setSelected(isSelected ? null : { row, index })
									}
								/>
							);
						})}
					</div>
				</div>
			))}
			{zoomed && (
				<MageCardZoom
					card={zoomed}
					tags={startingTags(counts?.inHand ?? 0, counts?.inDeck ?? 0)}
					onClose={() => setSelected(null)}
				/>
			)}
		</section>
	);
};
