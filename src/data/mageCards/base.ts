import type { MageCard } from "../../types";

/** Cartes de base, communes à tous les mages. */
export const CRYSTAL: MageCard = {
	name: "Cristal",
	nameEn: "Crystal",
	type: "gem",
	cost: 0,
	description: "Gagnez 1 éther.",
};

export const SPARK: MageCard = {
	name: "Étincelle",
	nameEn: "Spark",
	type: "spell",
	cost: 0,
	description: "Lancer : Infligez 1 dégât.",
};

export const BASE_CARDS: readonly MageCard[] = [CRYSTAL, SPARK];
