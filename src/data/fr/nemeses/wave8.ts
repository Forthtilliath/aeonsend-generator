import type { Nemesis } from "../../../types";

// Némésis d'une vague, rangées par boîte puis palier (voir fr/index.ts).
export const nemeses: Nemesis[] = [
	// Vague 8 : Le Commencement
	{
		id: "the-infecter",
		name: "L'Infecteur",
		nameEn: "The Infecter",
		difficulty: 4,
		description: "Le marais qui rend malade",
		lore: "Leisan décrit un marais qui ramollit le sol et rend malade quiconque s'en approche. Les infections de The Infecter ne quittent plus les mages.",
		tier: 1,
		hp: 60,
		expansion: "Le Commencement",
	},
	{
		// Pas de vie propre : les deux sorcières doivent être retournées.
		id: "the-coven",
		name: "L'Assemblée",
		nameEn: "The Coven",
		difficulty: 5,
		description: "Deux sorcières de la Sororité",
		lore: "Fille du Malheur et Matrone de la Malveillance : deux sorcières de la Sororité qui raillent ceux qui rebâtissent. Il faut les abattre toutes les deux.",
		tier: 2,
		expansion: "Le Commencement",
	},
	{
		id: "the-blight",
		name: "La Désolation",
		nameEn: "The Blight",
		difficulty: 7,
		description: "Le dieu flétri gardien des cristaux",
		lore: "Raven, seule survivante, décrit un vaste dieu flétri qui garde des cristaux où sont piégées ses victimes. The Blight force ses auréoles corrompues dans les paquets des mages.",
		tier: 3,
		hp: 60,
		expansion: "Le Commencement",
	},
	{
		id: "the-wrath",
		name: "La Colère",
		nameEn: "The Wrath",
		difficulty: 8,
		description: "Le soleil rouge qui se lève sur Gravehold",
		lore: "Un soleil rouge se lève sur Gravehold, fin et commencement à la fois. The Wrath ne subit aucun dégât direct : chaque coup fait avancer son marqueur de frappe, jusqu'à ce qu'il se déchaîne.",
		tier: 4,
		hp: 6,
		expansion: "Le Commencement",
	},
];
