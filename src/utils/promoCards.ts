import type { Card } from "../types";
import { ALL_CARDS } from "./cardBans";

/**
 * Cartes promo : numérotées PXXX (P06, P124…), comme sur le wiki. Elles restent
 * rangées dans la boîte de leur vague, mais ne sont tirées que si le joueur dit
 * les avoir (réglage « Cartes promo », désactivé par défaut).
 */
export const isPromoCard = (card: Pick<Card, "id">): boolean =>
	/^P\d+$/.test(card.id);

export const PROMO_IDS: ReadonlySet<string> = new Set(
	ALL_CARDS.filter(isPromoCard).map((card) => card.id),
);

/**
 * Cartes exclues du tirage : celles bannies par le joueur, plus les promos
 * quand il ne les a pas. Les bans du joueur restent intacts : réactiver les
 * promos les rend tirables, sauf celles qu'il a bannies lui-même.
 */
export const getExcludedIds = (
	userBanned: ReadonlySet<string>,
	includePromos: boolean,
): ReadonlySet<string> =>
	includePromos ? userBanned : new Set([...userBanned, ...PROMO_IDS]);
