import quCreation from "../assets/mage-tiles/qu-de-vieux-souvenirs-creation.avif";
import quDestruction from "../assets/mage-tiles/qu-de-vieux-souvenirs-destruction.avif";
import { slugify } from "../utils/slug";

/**
 * Images rangées par slug du nom (cf. `slugify`). Vite les copie dans
 * /assets avec un hash : elles profitent du cache long défini dans vercel.json.
 */
const bySlug = (files: Record<string, string>): Map<string, string> =>
	new Map(
		Object.entries(files).map(([path, url]) => [
			path.slice(path.lastIndexOf("/") + 1, path.lastIndexOf(".")),
			url,
		]),
	);

/** Haut des plateaux Némésis (`<id>.avif`), récupéré par scripts/nemesis-art.ps1. */
const NEMESIS_ART = bySlug(
	import.meta.glob<string>("../assets/nemeses/*.avif", {
		eager: true,
		query: "?url",
		import: "default",
	}),
);

/**
 * Plateaux des mages, scannés puis recadrés (960 px de large), en AVIF. Déposer
 * un scan dans src/assets/mages/<slug du nom>.jpg (ex. « moineau.jpg ») puis
 * lancer `bun run images` suffit à l'afficher dans la fiche du mage.
 */
const MAGE_BOARDS = bySlug(
	import.meta.glob<string>("../assets/mages/*.avif", {
		eager: true,
		query: "?url",
		import: "default",
	}),
);

/** Faces des tuiles de brèches (`<id>-open` / `<id>-closed`), cf. breachTiles.ts. */
const BREACH_FACES = bySlug(
	import.meta.glob<string>("../assets/breaches/*.avif", {
		eager: true,
		query: "?url",
		import: "default",
	}),
);

export const getBreachFace = (
	id: string,
	face: "open" | "closed",
): string | undefined => BREACH_FACES.get(`${id}-${face}`);

/** Une face d'une tuile recto verso posée sur un plateau. */
export interface TileFace {
	label: string;
	image: string;
}

/**
 * Tuile recto verso posée sur un plateau (ex. tuile Forme de Qu) : ses deux
 * faces et sa place sur le plateau, en % de la largeur et de la hauteur.
 */
export interface MageTile {
	name: string;
	front: TileFace;
	back: TileFace;
	area: { left: number; top: number; width: number; height: number };
}

/** Plateaux scannés avec une tuile, rangés par slug du nom du mage. */
const MAGE_TILES: Record<string, MageTile> = {
	"qu-de-vieux-souvenirs": {
		name: "tuile Forme",
		front: { label: "Forme Création", image: quCreation },
		back: { label: "Forme Destruction", image: quDestruction },
		// Emplacement du jeton Forme : x 0-512, y 82-814 du plateau à 1100 × 814 px.
		area: { left: 0, top: 10.07, width: 46.55, height: 89.93 },
	},
};

/**
 * Illustration rangée par id de la Némésis (stable) et non par nom : un nom
 * traduit ou corrigé ne lui fait pas perdre son image.
 */
export const getNemesisArt = (id: string): string | undefined =>
	NEMESIS_ART.get(id);

export const getMageBoard = (name: string): string | undefined =>
	MAGE_BOARDS.get(slugify(name));

export const getMageTile = (name: string): MageTile | undefined =>
	MAGE_TILES[slugify(name)];
