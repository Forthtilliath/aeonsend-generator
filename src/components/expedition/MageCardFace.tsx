import { useFitText } from "../../hooks/useFitText";
import type { MageCard } from "../../types";
import { getTypeLabel } from "../../utils/helpers";
import { CardText } from "./CardText";
import { CostBanner } from "./CostBanner";

interface MageCardFaceProps {
	card: MageCard;
	/** Lignes de l'en-tête : nombre en main et en pioche, ou exemplaires. */
	tags: string[];
}

/**
 * Contenu d'une carte propre à un mage (à placer dans un élément `.game-card`),
 * au visuel des cartes du marché : en haut, le nombre d'exemplaires à la place
 * de l'emplacement du tirage, puis le cadre de texte et la plaque du type.
 */
export const MageCardFace = ({ card, tags }: MageCardFaceProps) => {
	const textRef = useFitText<HTMLSpanElement>(card.description);
	const type =
		card.life === undefined
			? getTypeLabel(card.type)
			: `${getTypeLabel(card.type)} · ${card.life} PV`;

	return (
		<>
			{card.cost !== undefined && (
				<CostBanner card={{ ...card, cost: card.cost }} />
			)}

			<span className="game-card__head">
				{tags.length > 0 && (
					<span className="game-card__slot">
						{tags.map((tag) => (
							<span key={tag} className="game-card__slot-cost">
								{tag}
							</span>
						))}
					</span>
				)}
			</span>

			<span className="game-card__panel">
				<span className="game-card__name">{card.name}</span>
				<span ref={textRef} className="game-card__text">
					<CardText card={card} />
				</span>
			</span>

			<span className="game-card__type">{type}</span>
		</>
	);
};
