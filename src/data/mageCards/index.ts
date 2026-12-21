import type { Mage, MageCard, MageCards } from "../../types";
import { mageCards as creations } from "../creations/mageCards";
import { BASE_CARDS } from "./base";
import { mageCards as wave1 } from "./wave1";
import { mageCards as wave2 } from "./wave2";
import { mageCards as wave4 } from "./wave4";
import { mageCards as wave5 } from "./wave5";
import { mageCards as wave6 } from "./wave6";
import { mageCards as wave7 } from "./wave7";
import { mageCards as wave8 } from "./wave8";
import { mageCards as wave9 } from "./wave9";

export { BASE_CARDS } from "./base";

/** Cartes propres à chaque mage, par id de mage. */
export const MAGE_CARDS: Readonly<Record<string, MageCards>> = {
	...wave1,
	...wave2,
	...wave4,
	...wave5,
	...wave6,
	...wave7,
	...wave8,
	...wave9,
	...creations,
};

/** Carte de départ et son nombre d'exemplaires en main et en pioche. */
export interface StartingCardView {
	card: MageCard;
	inHand: number;
	inDeck: number;
}

const countIn = (cards: Mage["startingHand"], name: string): number =>
	(cards ?? [])
		.filter((card) => card.name === name)
		.reduce((sum, card) => sum + card.count, 0);

/**
 * Cartes de départ du mage, chacune une fois : ses cartes propres d'abord,
 * puis le Cristal et l'Étincelle s'il en a. Vide si sa main n'est pas saisie.
 */
export const getStartingCards = (mage: Mage): StartingCardView[] => {
	const starters = MAGE_CARDS[mage.id]?.starters ?? [];
	return [...starters, ...BASE_CARDS]
		.map((card) => ({
			card,
			inHand: countIn(mage.startingHand, card.name),
			inDeck: countIn(mage.startingDeck, card.name),
		}))
		.filter(({ inHand, inDeck }) => inHand + inDeck > 0);
};

/**
 * Main ou pioche de départ dépliée, une entrée par exemplaire et dans l'ordre
 * du plateau (« 2x Cristal, 1x Étincelle » donne trois cartes).
 */
export const expandStartingCards = (
	mage: Mage,
	cards: Mage["startingHand"],
): MageCard[] => {
	const known = [...(MAGE_CARDS[mage.id]?.starters ?? []), ...BASE_CARDS];
	return (cards ?? []).flatMap(({ count, name }) => {
		const card = known.find((candidate) => candidate.name === name);
		return card ? Array.from({ length: count }, () => card) : [];
	});
};
