import { createPluralize, pickRandom } from "@forthtilliath/ts-kit";
import type {
	Card,
	CardTypeMarket,
	Expansion,
	MageCardType,
	MarketCondition,
	Nemesis,
} from "../types";

export const isExpansionOwned = (
	expansion: Expansion,
	ownedExpansions: ReadonlySet<Expansion>,
): boolean => expansion === "Inconnue" || ownedExpansions.has(expansion);

export const matchesCondition = (
	card: Card,
	condition: MarketCondition,
): boolean => {
	switch (condition.operator) {
		case "any":
			return true;
		case "<=":
			return card.cost <= condition.cost;
		case ">=":
			return card.cost >= condition.cost;
		case "=":
			return card.cost === condition.cost;
		case "range":
			return card.cost >= condition.cost && card.cost <= condition.costMax;
	}
};

/** Coût affiché : « 6 », ou « 6* » quand une condition peut le réduire. */
export const formatCost = (
	card: Pick<Card, "conditionalCost">,
	cost: number,
): string => `${cost}${card.conditionalCost ? "*" : ""}`;

/** Coût d'achat et, s'il existe, coût de développement : « 6* (développer : 4*) ». */
export const formatCardCost = (card: Card): string =>
	card.developCost === undefined
		? formatCost(card, card.cost)
		: `${formatCost(card, card.cost)} (développer : ${formatCost(card, card.developCost)})`;

// Table complète, vérifiée par le typage : un type ajouté sans libellé ne
// compile pas, au lieu de s'afficher en « Sort » par défaut.
const TYPE_LABELS: Record<MageCardType | CardTypeMarket, string> = {
	gem: "Gemme",
	relic: "Relique",
	spell: "Sort",
	any: "Tout",
	// Cartes propres à certains mages, hors marché.
	minion: "Serviteur",
	ability: "Capacité",
	treasure: "Trésor",
	upgrade: "Amélioration",
};

export const getTypeLabel = (type: MageCardType | CardTypeMarket): string =>
	TYPE_LABELS[type];

export const getCriteriaLabel = (criteria: MarketCondition): string => {
	if (criteria.operator === "any") return "Tout";
	if (criteria.operator === "range") {
		return `Entre ${criteria.cost}⚡ et ${criteria.costMax}⚡`;
	}
	if (criteria.operator === "<=") {
		return `≤ ${criteria.cost}⚡`;
	}
	if (criteria.operator === ">=") {
		return `≥ ${criteria.cost}⚡`;
	}
	return `${criteria.cost}⚡`;
};

/**
 * Source de hasard : un nombre dans `[0, 1)` à chaque appel. Chaque tirage la
 * reçoit en paramètre (par défaut `secureRandom`) : les tests passent un
 * générateur à graine (`createSeededRandom`) pour un résultat reproductible.
 */
export type Random = () => number;

/**
 * Nombre dans `[0, 1)` tiré par `crypto.getRandomValues`, à passer aux
 * tirages de ts-kit (`shuffle`, `pickRandom`) à la place de `Math.random`.
 * L'écart à l'uniforme (au plus n / 2³² pour n éléments) est négligeable.
 */
export const secureRandom: Random = () => {
	const [value = 0] = crypto.getRandomValues(new Uint32Array(1));
	return value / 0x1_0000_0000;
};

/** Élément tiré au hasard ; lève une erreur sur un tableau vide. */
export const pickRandomItem = <T>(
	items: readonly T[],
	random: Random = secureRandom,
): T => {
	if (items.length === 0) {
		throw new Error("pickRandomItem: cannot pick from an empty array");
	}
	return pickRandom(items, random) as T;
};

/**
 * Élément tiré au hasard, chacun selon son poids (entier ou non, positif) :
 * un poids de 4 rend l'élément quatre fois plus probable qu'un poids de 1.
 * Lève une erreur sur un tableau vide.
 */
export const pickWeightedItem = <T>(
	items: readonly T[],
	weightOf: (item: T) => number,
	random: Random = secureRandom,
): T => {
	if (items.length === 0) {
		throw new Error("pickWeightedItem: cannot pick from an empty array");
	}
	const weights = items.map((item) => Math.max(0, weightOf(item)));
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	let threshold = random() * total;
	for (const [index, item] of items.entries()) {
		threshold -= weights[index] ?? 0;
		if (threshold < 0) return item;
	}
	return items.at(-1) as T;
};

/** Accord en nombre à la française (0 et 1 au singulier). */
export const plural = createPluralize("fr");

/** Vie affichée d'une Némésis : « spéciale » quand elle n'en a pas en propre. */
export const formatNemesisLife = (nemesis: Pick<Nemesis, "hp">): string =>
	nemesis.hp === undefined ? "spéciale" : String(nemesis.hp);

export function copyTuple<T extends unknown[]>(tuple: T): T {
	return tuple.slice() as T;
}
