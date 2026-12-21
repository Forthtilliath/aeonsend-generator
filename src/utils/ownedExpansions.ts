import {
	ALL_EXPANSIONS,
	DEFAULT_STANDALONE,
	isStandalone,
} from "../data/expansions";
import type { Expansion } from "../types";

// Une boîte autonome (de base) au moins reste toujours cochée : les extensions
// seules ne se jouent pas. Toutes les modifications de la collection passent
// par ces fonctions, et la relecture du localStorage par `ensureStandalone`.

/** Ajoute la boîte de base par défaut si aucune boîte autonome n'est cochée. */
export const ensureStandalone = (owned: Expansion[]): Expansion[] =>
	owned.some(isStandalone) ? owned : [DEFAULT_STANDALONE, ...owned];

/** Seule boîte autonome cochée : la décocher est refusé. */
export const isLastStandalone = (
	owned: Iterable<Expansion>,
	expansion: Expansion,
): boolean => {
	if (!isStandalone(expansion)) return false;
	const standalones = [...owned].filter(isStandalone);
	return standalones.length === 1 && standalones[0] === expansion;
};

/** Coche ou décoche une boîte, sauf la dernière boîte autonome cochée. */
export const toggleOwnedExpansion = (
	owned: Expansion[],
	expansion: Expansion,
): Expansion[] => {
	if (!owned.includes(expansion)) return [...owned, expansion];
	if (isLastStandalone(owned, expansion)) return owned;
	return owned.filter((e) => e !== expansion);
};

/**
 * « Tout décocher » : ne garde que la première boîte autonome cochée, dans
 * l'ordre des vagues (la boîte de base par défaut s'il n'y en a aucune).
 */
export const keepOneStandalone = (owned: Expansion[]): Expansion[] => [
	ALL_EXPANSIONS.find((e) => isStandalone(e) && owned.includes(e)) ??
		DEFAULT_STANDALONE,
];

/** Rien à décocher de plus : une seule boîte, autonome. */
export const isMinimalSelection = (owned: ReadonlySet<Expansion>): boolean =>
	owned.size === 1 && [...owned].every(isStandalone);
