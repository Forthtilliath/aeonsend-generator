import type { Expansion } from "../types";

export interface ExpansionWave {
	label: string;
	/** Boîte jouable seule, qui ouvre la vague. */
	standalone: Expansion;
	/** Extensions de la vague, qui demandent une boîte autonome pour être jouées. */
	expansions: Expansion[];
}

/**
 * Vagues de sortie, d'après https://aeonsend.wiki.gg/wiki/Set.
 * À l'État Sauvage et Tales of Old Gravehold n'appartiennent officiellement à
 * aucune vague : rangées comme sur le wiki, avec la boîte autonome qu'elles complètent.
 */
export const EXPANSION_WAVES: ExpansionWave[] = [
	{
		label: "Vague 1",
		standalone: "Aeon's End",
		expansions: ["Les Profondeurs", "Les Sans-Noms"],
	},
	{
		label: "Vague 2",
		standalone: "Guerre Éternelle",
		expansions: ["Le Vide", "Ténèbres d'Ailleurs"],
	},
	{
		label: "Vague 3",
		standalone: "Legacy",
		expansions: ["Secrets Enfouis"],
	},
	{
		label: "Vague 4",
		standalone: "Une Ère Nouvelle",
		expansions: ["Rêves Brisés", "De Vieux Souvenirs", "À l'État Sauvage"],
	},
	{
		label: "Vague 5",
		standalone: "Les Parias",
		expansions: ["Retour à Gravehold", "Le Village du Sud"],
	},
	{
		label: "Vague 6",
		standalone: "Legacy of Gravehold",
		expansions: ["The Ruins"],
	},
	{
		label: "Vague 7",
		standalone: "Past and Future",
		expansions: ["Origins", "Evolution"],
	},
	{
		label: "Vague 8",
		standalone: "Le Commencement",
		expansions: ["The Caverns", "The Abyss", "Tales of Old Gravehold"],
	},
	{
		label: "Vague 9",
		standalone: "Beyond the Breach",
		expansions: ["The Surface", "The Returned"],
	},
	// {
	// 	label: "Vague 10",
	// 	standalone: "System Overload",
	// 	expansions: ["The Cinderkeep", "The Wastes"],
	// },
];

export const waveBoxes = (wave: ExpansionWave): Expansion[] => [
	wave.standalone,
	...wave.expansions,
];

export const ALL_EXPANSIONS: Expansion[] = EXPANSION_WAVES.flatMap(waveBoxes);

/** Boîtes autonomes (de base) : il en faut au moins une pour jouer. */
export const STANDALONE_EXPANSIONS: ReadonlySet<Expansion> = new Set(
	EXPANSION_WAVES.map((wave) => wave.standalone),
);

export const isStandalone = (expansion: Expansion): boolean =>
	STANDALONE_EXPANSIONS.has(expansion);

/** Boîte de base cochée d'office quand aucune ne l'est. */
export const DEFAULT_STANDALONE: Expansion = "Aeon's End";

/**
 * Boîtes encore inédites en français : leur contenu est une traduction maison,
 * avec le nom anglais de chaque élément (`nameEn`) pour le retrouver sur le wiki.
 */
export const US_ONLY_EXPANSIONS: ReadonlySet<Expansion> = new Set<Expansion>([
	"Legacy of Gravehold",
	"The Ruins",
	"Past and Future",
	"Origins",
	"Evolution",
	"The Caverns",
	"The Abyss",
	"Tales of Old Gravehold",
	"Beyond the Breach",
	"The Surface",
	"The Returned",
	"System Overload",
	"The Cinderkeep",
	"The Wastes",
]);

/** Anciens noms de boîtes, encore présents dans les réglages enregistrés. */
export const RENAMED_EXPANSIONS: ReadonlyMap<string, Expansion> = new Map<
	string,
	Expansion
>([
	["Les Cavernes", "The Caverns"],
	["Les Abysses", "The Abyss"],
]);

/**
 * Boîtes masquées (vague 10, sans contenu tant qu'elle n'est pas sur le wiki),
 * encore présentes dans les réglages enregistrés : retirées à la relecture.
 */
export const HIDDEN_EXPANSIONS: ReadonlySet<string> = new Set<Expansion>([
	"System Overload",
	"The Cinderkeep",
	"The Wastes",
]);
