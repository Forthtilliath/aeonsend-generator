import { getMageBoard, getNemesisArt } from "../data/artwork";
import { allCards, allMages, allNemeses } from "../data/catalog";
import { ALL_EXPANSIONS } from "../data/expansions";
import { allFoes, allFriends } from "../data/friendsFoes";
import { MAGE_CARDS } from "../data/mageCards";
import type {
	Card,
	CardType,
	Expansion,
	FriendFoe,
	Mage,
	Nemesis,
} from "../types";
import { isPromoCard } from "./promoCards";

/** Carte du marché avec son type (les fichiers de cartes les rangent par type). */
export interface TypedCard extends Card {
	type: CardType;
}

/** Tout ce qu'une boîte apporte, rangé pour la page « Contenu des boîtes ». */
export interface BoxContents {
	expansion: Expansion;
	mages: Mage[];
	nemeses: Nemesis[];
	friends: FriendFoe[];
	foes: FriendFoe[];
	cards: Record<CardType, TypedCard[]>;
	cardCount: number;
	/** Dont cartes promo (rangées dans la boîte, absentes de son contenu officiel). */
	promoCount: number;
}

const byName = (a: { name: string }, b: { name: string }): number =>
	a.name.localeCompare(b.name, "fr");

const TYPED_CARDS: TypedCard[] = [
	...allCards.gems.map((card) => ({ ...card, type: "gem" as const })),
	...allCards.relics.map((card) => ({ ...card, type: "relic" as const })),
	...allCards.spells.map((card) => ({ ...card, type: "spell" as const })),
];

const ALL_NEMESES: Nemesis[] = Object.values(allNemeses).flat();

const cardsOf = (expansion: Expansion, type: CardType): TypedCard[] =>
	TYPED_CARDS.filter(
		(card) => card.expansion === expansion && card.type === type,
	).sort((a, b) => a.cost - b.cost || byName(a, b));

export const getBoxContents = (expansion: Expansion): BoxContents => {
	const cards = {
		gem: cardsOf(expansion, "gem"),
		relic: cardsOf(expansion, "relic"),
		spell: cardsOf(expansion, "spell"),
	};
	return {
		expansion,
		mages: allMages.filter((mage) => mage.expansion === expansion).sort(byName),
		nemeses: ALL_NEMESES.filter(
			(nemesis) => nemesis.expansion === expansion,
		).sort((a, b) => a.tier - b.tier || byName(a, b)),
		friends: allFriends.filter((friend) => friend.expansion === expansion),
		foes: allFoes.filter((foe) => foe.expansion === expansion),
		cards,
		cardCount: cards.gem.length + cards.relic.length + cards.spell.length,
		promoCount: Object.values(cards)
			.flat()
			.filter((card) => isPromoCard(card)).length,
	};
};

/**
 * Boîtes dans l'ordre des vagues, plus « Inconnue » si des éléments n'ont pas
 * encore de boîte attribuée (Némésis non confirmées) : à compléter.
 */
export const listBoxes = (): Expansion[] => {
	const unknown = [
		...allMages,
		...ALL_NEMESES,
		...allFriends,
		...allFoes,
		...TYPED_CARDS,
	].some((item) => item.expansion === "Inconnue");
	return unknown ? [...ALL_EXPANSIONS, "Inconnue"] : [...ALL_EXPANSIONS];
};

/** Données encore absentes pour un mage : plateau scanné, départ, cartes propres. */
export const getMageGaps = (mage: Mage): string[] => [
	...(getMageBoard(mage.name) ? [] : ["plateau"]),
	...(mage.startingHand?.length ? [] : ["main de départ"]),
	...(mage.startingDeck?.length ? [] : ["pioche de départ"]),
	...(MAGE_CARDS[mage.id] ? [] : ["cartes du mage"]),
];

/** Données encore absentes pour une Némésis : illustration du plateau. */
export const getNemesisGaps = (nemesis: Nemesis): string[] =>
	getNemesisArt(nemesis.id) ? [] : ["illustration"];

/** Données encore absentes pour un ami ou un ennemi : texte de ses cartes. */
export const getFriendFoeGaps = (friendFoe: FriendFoe): string[] =>
	friendFoe.deck.every((card) => card.description) ? [] : ["textes des cartes"];
