import { US_ONLY_EXPANSIONS } from "../../data/expansions";
import { getStartingCards, MAGE_CARDS } from "../../data/mageCards";
import type { Mage } from "../../types";
import { MageCardGrid } from "./MageCardGrid";

/** « 1 en main », « 4 en pioche » : seulement les lignes non nulles. */
const startingTags = (inHand: number, inDeck: number): string[] => [
	...(inHand > 0 ? [`${inHand} en main`] : []),
	...(inDeck > 0 ? [`${inDeck} en pioche`] : []),
];

/**
 * Cartes du mage : ses cartes de départ (cartes propres, puis Cristal et
 * Étincelle) avec leur nombre en main et en pioche, puis ses paquets mis de
 * côté (améliorations, zone d'échange…), et l'encadré de son plateau.
 */
export const MageCardsSection = ({ mage }: { mage: Mage }) => {
	const entry = MAGE_CARDS[mage.id];
	const starting = getStartingCards(mage);
	if (!entry && starting.length === 0 && !mage.boardNote) return null;
	const houseTranslated =
		entry?.houseTranslation || US_ONLY_EXPANSIONS.has(mage.expansion);

	return (
		<section className="space-y-4">
			<h4 className="rune-title text-sm">Cartes du mage</h4>

			{mage.boardNote && (
				<p className="rune-panel rune-panel--sunken p-3 text-center text-sm italic leading-relaxed text-bone-300">
					{mage.boardNote}
				</p>
			)}

			{starting.length > 0 && (
				<MageCardGrid
					title="Cartes de départ"
					items={starting.map(({ card, inHand, inDeck }) => ({
						card,
						tags: startingTags(inHand, inDeck),
					}))}
				/>
			)}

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
