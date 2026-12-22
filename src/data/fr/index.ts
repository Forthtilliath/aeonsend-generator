import type { Mage, Nemesis } from "../../types";
import { cards as wave1Cards } from "./cards/wave1";
import { cards as wave2Cards } from "./cards/wave2";
import { cards as wave3Cards } from "./cards/wave3";
import { cards as wave4Cards } from "./cards/wave4";
import { cards as wave5Cards } from "./cards/wave5";
import { cards as wave6Cards } from "./cards/wave6";
import { cards as wave7Cards } from "./cards/wave7";
import { cards as wave8Cards } from "./cards/wave8";
import { cards as wave9Cards } from "./cards/wave9";
import { mages as wave1Mages } from "./mages/wave1";
import { mages as wave2Mages } from "./mages/wave2";
import { mages as wave4Mages } from "./mages/wave4";
import { mages as wave5Mages } from "./mages/wave5";
import { mages as wave8Mages } from "./mages/wave8";
import { nemeses as wave1Nemeses } from "./nemeses/wave1";
import { nemeses as wave2Nemeses } from "./nemeses/wave2";
import { nemeses as wave3Nemeses } from "./nemeses/wave3";
import { nemeses as wave4Nemeses } from "./nemeses/wave4";
import { nemeses as wave5Nemeses } from "./nemeses/wave5";
import { nemeses as wave8Nemeses } from "./nemeses/wave8";

/** Fichiers de cartes des boîtes sorties en français, un par vague. */
export const FR_CARD_FILES = {
	"fr/cards/wave1.ts": wave1Cards,
	"fr/cards/wave2.ts": wave2Cards,
	"fr/cards/wave3.ts": wave3Cards,
	"fr/cards/wave4.ts": wave4Cards,
	"fr/cards/wave5.ts": wave5Cards,
	"fr/cards/wave6.ts": wave6Cards,
	"fr/cards/wave7.ts": wave7Cards,
	"fr/cards/wave8.ts": wave8Cards,
	"fr/cards/wave9.ts": wave9Cards,
};

/** Mages des boîtes sorties en français, un fichier par vague (aucun en vague 3). */
export const FR_MAGE_FILES: Record<string, Mage[]> = {
	"fr/mages/wave1.ts": wave1Mages,
	"fr/mages/wave2.ts": wave2Mages,
	"fr/mages/wave4.ts": wave4Mages,
	"fr/mages/wave5.ts": wave5Mages,
	"fr/mages/wave8.ts": wave8Mages,
};

export const frMages: Mage[] = Object.values(FR_MAGE_FILES).flat();

/**
 * Némésis des boîtes sorties en VF, un fichier par vague, chacun rangé par
 * boîte (ordre de EXPANSION_WAVES) puis palier : un test vérifie cet ordre.
 * Vie, difficulté et palier d'après https://aeonsend.wiki.gg/ (vérifié le
 * 2026-12-21). Palier = affrontement d'expédition indiqué par le wiki ; « 4 ou
 * 5 » est rangé au palier 4 (5e affrontement : ROADMAP.md, section 2).
 * Noms anglais en attendant le nom de la VF (`name` = `nameEn`).
 */
export const FR_NEMESIS_FILES: Record<string, Nemesis[]> = {
	"fr/nemeses/wave1.ts": wave1Nemeses,
	"fr/nemeses/wave2.ts": wave2Nemeses,
	"fr/nemeses/wave3.ts": wave3Nemeses,
	"fr/nemeses/wave4.ts": wave4Nemeses,
	"fr/nemeses/wave5.ts": wave5Nemeses,
	"fr/nemeses/wave8.ts": wave8Nemeses,
};

export const frNemeses: Nemesis[] = Object.values(FR_NEMESIS_FILES).flat();
