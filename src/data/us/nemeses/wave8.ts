import type { Nemesis } from "../../../types";

// Némésis d'une vague, rangées par boîte puis palier (voir us/index.ts).
export const nemeses: Nemesis[] = [
	// Vague 8 : The Caverns
	{
		id: "spectre-absorbant",
		name: "Spectre absorbant",
		nameEn: "Absorbing Wraith",
		article: "le",
		difficulty: 8,
		description: "Le froid qui fige la réserve",
		lore: "Au plus profond des cavernes gelées rôde un spectre sans chaleur. Il fige les cartes de la réserve en stase et frappe Gravehold d'autant plus fort qu'il en retient.",
		tier: 4,
		hp: 85,
		expansion: "The Caverns",
	},
	// Vague 8 : The Abyss
	{
		id: "reliquaire",
		name: "Reliquaire",
		nameEn: "The Reliquary",
		article: "le",
		difficulty: 6,
		description: "L'ouvreur de portails du Vide",
		lore: "Une silhouette presque humaine qui déchire des portails comme des brèches. Ses obsessions, si rien ne les retarde, font surgir les serviteurs du cataclysme.",
		tier: 3,
		hp: 70,
		expansion: "The Abyss",
	},
];
