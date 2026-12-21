import { isCreation, US_ONLY_EXPANSIONS } from "../data/expansions";
import type { Expansion } from "../types";

/**
 * Origine d'un texte : boîte officielle sortie en VF, traduction maison (boîte
 * inédite en français, ou boîte VF dont le texte officiel manque encore), ou
 * création de l'auteur de l'app.
 */
export type ContentSource = "official" | "house" | "creation";

/** Déduite de la boîte, sans champ à tenir à jour sur chaque élément. */
export const getContentSource = (
	expansion: Expansion,
	houseTranslation = false,
): ContentSource => {
	if (isCreation(expansion)) return "creation";
	if (houseTranslation || US_ONLY_EXPANSIONS.has(expansion)) return "house";
	return "official";
};

export const SOURCE_LABELS: Record<
	Exclude<ContentSource, "official">,
	string
> = {
	house: "traduction maison",
	creation: "création",
};

/** Libellé de l'origine, ou `null` pour un texte officiel. */
export const getSourceLabel = (source: ContentSource): string | null =>
	source === "official" ? null : SOURCE_LABELS[source];
