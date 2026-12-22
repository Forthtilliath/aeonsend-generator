import type { Mage, Nemesis } from "../../types";
import { cards as wave6Cards } from "./cards/wave6";
import { cards as wave7Cards } from "./cards/wave7";
import { cards as wave8Cards } from "./cards/wave8";
import { cards as wave9Cards } from "./cards/wave9";
import { mages as wave6Mages } from "./mages/wave6";
import { mages as wave7Mages } from "./mages/wave7";
import { mages as wave8Mages } from "./mages/wave8";
import { mages as wave9Mages } from "./mages/wave9";
import { nemeses as wave6Nemeses } from "./nemeses/wave6";
import { nemeses as wave7Nemeses } from "./nemeses/wave7";
import { nemeses as wave8Nemeses } from "./nemeses/wave8";
import { nemeses as wave9Nemeses } from "./nemeses/wave9";

/** Fichiers de cartes des boîtes inédites en français, un par vague. */
export const US_CARD_FILES = {
	"us/cards/wave6.ts": wave6Cards,
	"us/cards/wave7.ts": wave7Cards,
	"us/cards/wave8.ts": wave8Cards,
	"us/cards/wave9.ts": wave9Cards,
};

/** Mages des boîtes inédites en français, un fichier par vague. */
export const US_MAGE_FILES: Record<string, Mage[]> = {
	"us/mages/wave6.ts": wave6Mages,
	"us/mages/wave7.ts": wave7Mages,
	"us/mages/wave8.ts": wave8Mages,
	"us/mages/wave9.ts": wave9Mages,
};

export const usMages: Mage[] = Object.values(US_MAGE_FILES).flat();

/**
 * Némésis des boîtes inédites en français : traduction maison d'après
 * https://aeonsend.wiki.gg/ (Legacy of Gravehold vérifiée le 2026-12-21).
 * Un fichier par vague, rangé par boîte (ordre de EXPANSION_WAVES) puis
 * palier : un test vérifie cet ordre. Palier = affrontement d'expédition
 * indiqué par le wiki ; « 4 ou 5 » est rangé au palier 4 (5e affrontement :
 * ROADMAP.md, section 2). Récits résumés à partir des citations du wiki.
 */
export const US_NEMESIS_FILES: Record<string, Nemesis[]> = {
	"us/nemeses/wave6.ts": wave6Nemeses,
	"us/nemeses/wave7.ts": wave7Nemeses,
	"us/nemeses/wave8.ts": wave8Nemeses,
	"us/nemeses/wave9.ts": wave9Nemeses,
};

export const usNemeses: Nemesis[] = Object.values(US_NEMESIS_FILES).flat();
