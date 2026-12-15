import { X } from "lucide-react";
import { useState } from "react";
import type { MageCard } from "../../types";
import { MageCardFace } from "./MageCardFace";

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
						key={card.name}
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
				<figure className="mage-card-zoom rune-panel rune-panel--sunken relative px-4 pb-4 pt-9">
					<button
						type="button"
						onClick={() => setSelected(null)}
						aria-label="Fermer la carte agrandie"
						className="absolute right-2 top-2 z-10 rounded-full p-1 text-bone-400 hover:text-bone-100 focus-visible:outline-2 focus-visible:outline-aether-300"
					>
						<X className="size-4" />
					</button>
					<div
						data-type={zoomed.card.type}
						className="game-card game-card--large shadow-[0_0_60px_-20px_var(--type)]"
					>
						<MageCardFace card={zoomed.card} tags={zoomed.tags} />
					</div>
				</figure>
			)}
		</section>
	);
};
