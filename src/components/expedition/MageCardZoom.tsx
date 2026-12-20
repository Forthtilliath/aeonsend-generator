import { X } from "lucide-react";
import { useEscapeLayer } from "../../hooks/useEscapeLayer";
import type { MageCard } from "../../types";
import { MageCardFace } from "./MageCardFace";

interface MageCardZoomProps {
	card: MageCard;
	tags: string[];
	onClose: () => void;
}

/** Carte d'un mage agrandie sous son groupe, pour lire son texte. */
export const MageCardZoom = ({ card, tags, onClose }: MageCardZoomProps) => {
	useEscapeLayer(onClose);
	return (
		<figure className="mage-card-zoom rune-panel rune-panel--sunken relative px-4 pb-4 pt-9">
			<button
				type="button"
				onClick={onClose}
				aria-label="Fermer la carte agrandie"
				className="absolute right-2 top-2 z-10 rounded-full p-1 text-bone-400 hover:text-bone-100 focus-visible:outline-2 focus-visible:outline-aether-300"
			>
				<X className="size-4" />
			</button>
			<div
				data-type={card.type}
				className="game-card game-card--large shadow-[0_0_60px_-20px_var(--type)]"
			>
				<MageCardFace card={card} tags={tags} />
			</div>
		</figure>
	);
};
