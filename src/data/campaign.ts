/**
 * Affrontements d'une campagne : un par palier, du 1 au 4. Seul endroit où ce
 * nombre est écrit (type, schéma, formulaire, libellés, tirage des paliers).
 */
export const CAMPAIGN_LENGTH = 4;

/** Choix proposés : un affrontement seul, ou la campagne entière. */
export const BATTLE_COUNTS = [1, CAMPAIGN_LENGTH] as const;

export type BattleCount = (typeof BATTLE_COUNTS)[number];
