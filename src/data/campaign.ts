import type { SetupConfig } from "../types";

/**
 * Affrontements d'une campagne : un par palier, du 1 au 4. Seul endroit où ce
 * nombre est écrit (type, schéma, formulaire, libellés, tirage des paliers).
 */
export const CAMPAIGN_LENGTH = 4;

/**
 * Campagne longue de la vague 9 (Beyond the Breach) : les 4 paliers, puis un
 * 5e affrontement contre un boss tiré dans une liste à part (fifthBattle.ts).
 */
export const LONG_CAMPAIGN_LENGTH = 5;

/** Plafond du nombre d'affrontements d'une expédition (schémas). */
export const MAX_BATTLES = LONG_CAMPAIGN_LENGTH;

/** Choix proposés : un affrontement seul, la campagne, ou la campagne longue. */
export const BATTLE_COUNTS = [
	1,
	CAMPAIGN_LENGTH,
	LONG_CAMPAIGN_LENGTH,
] as const;

export type BattleCount = (typeof BATTLE_COUNTS)[number];

/** Réglages de tirage tant que le joueur n'a rien changé. */
export const DEFAULT_SETUP: SetupConfig = {
	numPlayers: 2,
	extraMages: 2,
	battleCount: CAMPAIGN_LENGTH,
	tier: 1,
	marketResets: 1,
	cardRerolls: 2,
	removeExcess: true,
	xaxosOutcast: false,
	friendsFoes: false,
	avoidRecentNemeses: false,
};
