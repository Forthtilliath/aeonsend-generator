/** Données fixes pour les tests de composants : pas de tirage au hasard. */
import { allCards, allMages, allNemeses } from "../data/catalog";
import type {
	Battle,
	Card,
	CardType,
	Expedition,
	MarketCondition,
	SupplyCard,
} from "../types";
import { at } from "./at";

export const anySlot = (type: MarketCondition["type"]): MarketCondition => ({
	type,
	operator: "any",
	cost: null,
});

export const toSupplyCard = (
	card: Card,
	type: CardType,
	position: number,
	criteria: MarketCondition = anySlot(type),
): SupplyCard => ({ ...card, type, position, criteria });

/** Marché de 9 emplacements « Tout » : 3 gemmes, 2 reliques, 4 sorts. */
export const FIXED_MARKET: MarketCondition[] = [
	...Array.from({ length: 3 }, () => anySlot("gem")),
	...Array.from({ length: 2 }, () => anySlot("relic")),
	...Array.from({ length: 4 }, () => anySlot("spell")),
];

/** Marché tiré, dans l'ordre du catalogue (les premières cartes de chaque type). */
export const fixedSupply = (): SupplyCard[] =>
	[
		...allCards.gems.slice(0, 3).map((card) => [card, "gem"] as const),
		...allCards.relics.slice(0, 2).map((card) => [card, "relic"] as const),
		...allCards.spells.slice(0, 4).map((card) => [card, "spell"] as const),
	].map(([card, type], idx) => toSupplyCard(card, type, idx + 1));

export const makeBattle = (overrides: Partial<Battle> = {}): Battle => ({
	number: 1,
	tier: 1,
	nemesis: at(allNemeses[1], 0),
	mages: allMages.slice(0, 2),
	supply: fixedSupply(),
	remainingResets: 1,
	remainingRerolls: 2,
	...overrides,
});

export const makeExpedition = (
	overrides: Partial<Expedition> = {},
): Expedition => ({
	id: "test",
	battles: [makeBattle()],
	marketConfig: FIXED_MARKET,
	xaxosOutcast: false,
	numPlayers: 2,
	story: {
		intro: "Prologue de test.",
		transitions: [],
		epilogue: "Épilogue de test.",
	},
	...overrides,
});
