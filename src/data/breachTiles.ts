import type { Breach, Mage } from "../types";
import data from "./breachTiles.json";

/**
 * Tuiles de brèches : brèches standard I à IV et brèches spéciales de certains
 * mages. Les images (`src/assets/breaches/<id>-open.jpg` / `-closed.jpg`) sont
 * produites par `scripts/breach-tiles.ps1` à partir du même JSON.
 */
export interface BreachTile {
	name: string;
	/** Numéro imprimé (coûts de la face fermée) ; absent d'une brèche hors plateau du mage. */
	numeral?: string;
	/** Effet de la brèche une fois ouverte, en clair. */
	effect?: string;
	/** Absente : tuile à une seule face (toujours ouverte). */
	closed?: { file: string; template?: string };
}

interface MageBreachTiles {
	/** Brèches spéciales par emplacement (1 à 4). */
	breaches?: Record<string, string>;
	/** Tuiles en plus des 4 emplacements (ex. brèches scellées). */
	extras?: string[];
}

export interface BreachTilesData {
	tiles: Record<string, BreachTile>;
	mages: Record<string, MageBreachTiles>;
}

export const breachTilesData: BreachTilesData = data;

export type BreachFace = "open" | "closed";

/** Tuile posée sur le plateau, dans son état de départ. */
export interface PlacedBreach {
	id: string;
	tile: BreachTile;
	/** Face visible en début de partie. */
	face: BreachFace;
	/** Rotation (degrés, sens horaire) de la face fermée. */
	rotation: number;
}

/** Angle de chaque orientation (position du quart coloré), sens horaire. */
const ORIENTATION_DEGREES: Partial<Record<Breach, number>> = {
	bottom: 0,
	left: 90,
	top: 180,
	right: 270,
};

/** La face fermée de ce modèle est dessinée quart coloré en haut. */
const FACING_TOP_TEMPLATES = new Set(["lucien"]);

/** Rotation à appliquer à l'image fermée pour l'orientation voulue. */
export const closedRotation = (tile: BreachTile, breach: Breach): number => {
	const target = ORIENTATION_DEGREES[breach] ?? 0;
	const template = tile.closed?.template;
	const facing = template && FACING_TOP_TEMPLATES.has(template) ? 180 : 0;
	return (target - facing + 360) % 360;
};

export const getBreachTile = (id: string): BreachTile => {
	const tile = breachTilesData.tiles[id];
	if (!tile) throw new Error(`Tuile de brèche inconnue : ${id}`);
	return tile;
};

/** Les 4 emplacements du mage : `null` quand il n'a pas de brèche. */
export const getMageBreaches = (mage: Mage): (PlacedBreach | null)[] => {
	const special = breachTilesData.mages[mage.id]?.breaches ?? {};
	return mage.breachs.map((breach, idx) => {
		if (breach === "none") return null;
		const id = special[String(idx + 1)] ?? `standard-${idx + 1}`;
		const tile = getBreachTile(id);
		return breach === "open"
			? { id, tile, face: "open", rotation: 0 }
			: { id, tile, face: "closed", rotation: closedRotation(tile, breach) };
	});
};

/** Tuiles hors emplacements, montrées face fermée quand elles en ont une. */
export const getMageExtraBreaches = (mage: Mage): PlacedBreach[] =>
	(breachTilesData.mages[mage.id]?.extras ?? []).map((id) => {
		const tile = getBreachTile(id);
		return { id, tile, face: tile.closed ? "closed" : "open", rotation: 0 };
	});
