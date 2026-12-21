import { useState } from "react";
import type { MageCard } from "../../types";
import { MageCardFace } from "./MageCardFace";
import { MageCardZoom } from "./MageCardZoom";

export interface MageCardItem {
	card: MageCard;
	/** Lignes de l'en-tête de la carte (« 1 en main », « ×2 »…). */
	tags: string[];
}

interface MageCardGridProps {
	title: string;
	note?: string;
	items: MageCardItem[];
}

/**
 * Groupe de cartes d'un mage en petites cartes. Un appui en agrandit une sous
 * la grille, pour lire un texte long ; un second appui la referme.
 */
export const MageCardGrid = ({ title, note, items }: MageCardGridProps) => {
	const [selected, setSelected] = useState<number | null>(null);
	const zoomed = selected === null ? null : (items[selected] ?? null);

	return (
		<section className="space-y-2">
			<h5 className="text-center text-xs uppercase tracking-[0.2em] text-bone-400">
				{title}
			</h5>
			{note && (
				<p className="text-center text-xs italic leading-relaxed text-bone-400">
					{note}
				</p>
			)}
			<div className="grid grid-cols-2 gap-3">
				{items.map(({ card, tags }, idx) => (
					<button
						// Un même nom peut revenir à plusieurs coûts (paquet d'amélioration).
						key={`${card.name}-${card.cost ?? ""}`}
						type="button"
						data-type={card.type}
						aria-pressed={selected === idx}
						aria-label={`${card.name} : ${selected === idx ? "réduire" : "agrandir"}`}
						onClick={() =>
							setSelected((current) => (current === idx ? null : idx))
						}
						className={`game-card game-card--mage ${selected === idx ? "ring-2 ring-aether-300" : ""}`}
					>
						<MageCardFace card={card} tags={tags} />
					</button>
				))}
			</div>
			{zoomed && (
				<MageCardZoom
					card={zoomed.card}
					tags={zoomed.tags}
					onClose={() => setSelected(null)}
				/>
			)}
		</section>
	);
};
