import type { BattleResult } from "../types";

/**
 * Campagne pas à pas : nombre d'affrontements visibles. Tant que la Némésis
 * d'un affrontement n'est pas vaincue, la suite reste cachée (Némésis, récit,
 * épilogue), à l'écran, dans l'export et dans l'historique. Déduit des issues
 * saisies, donc rien à enregistrer : effacer une victoire recache la suite.
 */
export const revealedBattleCount = (
	battles: readonly { result?: BattleResult }[],
): number => {
	const firstUnwon = battles.findIndex((battle) => battle.result !== "victory");
	return firstUnwon === -1 ? battles.length : firstUnwon + 1;
};
