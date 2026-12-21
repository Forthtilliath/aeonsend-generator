import { isCreation, US_ONLY_EXPANSIONS } from "../../data/expansions";
import { MAGE_CARDS } from "../../data/mageCards";
import type { Mage } from "../../types";
import { MageCardGrid } from "./MageCardGrid";
import { MageStartingCards } from "./MageStartingCards";

/**
 * Cartes du mage : l'encadré de son plateau, sa main et sa pioche de départ
 * carte par carte, puis ses paquets mis de côté (améliorations, zone
 * d'échange…).
 */
export const MageCardsSection = ({ mage }: { mage: Mage }) => {
	const entry = MAGE_CARDS[mage.id];
	const hasStarting =
		!!mage.startingHand?.length || !!mage.startingDeck?.length;
	if (!entry && !hasStarting && !mage.boardNote) return null;
	const houseTranslated =
		!isCreation(mage.expansion) &&
		(entry?.houseTranslation || US_ONLY_EXPANSIONS.has(mage.expansion));

	return (
		<section className="space-y-4">
			<h4 className="rune-title text-sm">Cartes du mage</h4>

			{mage.boardNote && (
				<p className="rune-panel rune-panel--sunken p-3 text-center text-sm italic leading-relaxed text-bone-300 whitespace-pre-line">
					{mage.boardNote}
				</p>
			)}

			<MageStartingCards mage={mage} />

			{entry?.decks?.map((deck) => (
				<MageCardGrid
					key={deck.name}
					title={deck.name}
					note={deck.note}
					items={deck.cards.map((card) => ({
						card,
						tags: card.count ? [`× ${card.count}`] : [],
					}))}
				/>
			))}

			{entry && houseTranslated && (
				<p className="text-center text-xs italic text-bone-500">
					Textes des cartes : traduction maison d'après le wiki anglais.
				</p>
			)}
		</section>
	);
};
