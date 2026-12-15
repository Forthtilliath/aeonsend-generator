import type { MageCard, MageCardType } from "../../types";

type Extra = Partial<
	Omit<MageCard, "name" | "nameEn" | "type" | "description">
>;

/** Carte d'un type donné, coût 0 par défaut (carte de départ). */
const card =
	(type: MageCardType) =>
	(
		name: string,
		nameEn: string,
		description: string,
		extra: Extra = {},
	): MageCard => ({
		name,
		nameEn,
		type,
		cost: 0,
		description,
		...extra,
	});

export const gem = card("gem");
export const relic = card("relic");
export const spell = card("spell");

/** Serviteur (6 points de vie chez Quilius) : pas de coût. */
export const minion = (
	name: string,
	nameEn: string,
	life: number,
	description: string,
): MageCard => ({ name, nameEn, type: "minion", life, description });

/** Carte sans coût imprimé (trésor, carte Capacité). */
export const uncosted =
	(type: "ability" | "treasure") =>
	(name: string, nameEn: string, description: string): MageCard => ({
		name,
		nameEn,
		type,
		description,
	});
