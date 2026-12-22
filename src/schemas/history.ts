import { z } from "zod/mini";
import { ALL_EXPANSIONS } from "../data/expansions";
import type { Expansion } from "../types";
import { storedExpeditionObjectSchema } from "./expedition";
import { preferencesSchema } from "./preferences";
import { intBetween, normalizeExpansions, SETUP_LIMITS } from "./storage";

// Historique des expéditions : chaque tirage y entre et suit ses changements
// (relances, issue des affrontements). Volume : quelques ko par expédition,
// 10 ko au pire (5 affrontements, marchés de 12 cartes), soit 1 Mo pour 100
// expéditions (mesuré par history.test.ts). Le localStorage (environ 5 Mo)
// suffit : pas d'IndexedDB.

/** Expéditions conservées : au-delà, les plus anciennes sont oubliées. */
export const HISTORY_LIMIT = 100;
/** Format de l'historique (enregistré et exporté) : à incrémenter s'il change. */
export const HISTORY_VERSION = 1;
/** Identifiant du fichier d'export : un autre JSON est refusé d'emblée. */
export const HISTORY_FILE_FORMAT = "aeonsend-generator/history";
/**
 * Version du fichier exporté. 2 : réglages joints (`preferences`) ; un fichier
 * de version 1 (historique seul) reste importable.
 */
export const HISTORY_FILE_VERSION = 2;

/** Horodatage en millisecondes (bornes de `Date`). */
const timestamp = intBetween(0, 8.64e15);

export const historyEntrySchema = z.object({
	/** Date du tirage. */
	createdAt: timestamp,
	/** Dernier changement (relance, issue d'un affrontement…). */
	updatedAt: timestamp,
	/** Boîtes cochées au moment du tirage. */
	expansions: z.pipe(
		z.transform(normalizeExpansions),
		z
			.array(z.enum(ALL_EXPANSIONS as [Expansion, ...Expansion[]]))
			.check(z.maxLength(ALL_EXPANSIONS.length)),
	),
	/** Réinitialisations et relances de départ : « Rejouer » les rend. */
	limits: z.object({
		marketResets: intBetween(0, SETUP_LIMITS.marketResets[1]),
		cardRerolls: intBetween(0, SETUP_LIMITS.cardRerolls[1]),
	}),
	expedition: storedExpeditionObjectSchema,
});

export type HistoryEntry = z.infer<typeof historyEntrySchema>;

const hasUniqueIds = (entries: HistoryEntry[]): boolean =>
	new Set(entries.map((entry) => entry.expedition.id)).size === entries.length;

/**
 * Fichier importé : rejeté en entier à la première anomalie (rien n'est
 * appliqué), clés inconnues supprimées.
 */
export const historyFileSchema = z.object({
	format: z.literal(HISTORY_FILE_FORMAT),
	version: z.literal([1, HISTORY_FILE_VERSION]),
	preferences: z.optional(preferencesSchema),
	entries: z
		.array(historyEntrySchema)
		.check(
			z.maxLength(HISTORY_LIMIT),
			z.refine(hasUniqueIds, "Expédition en double dans le fichier"),
		),
});

export type HistoryFile = z.infer<typeof historyFileSchema>;

/** Garde les entrées valides, sans doublon d'id (la première l'emporte). */
const keepValidEntries = (entries: unknown[]): HistoryEntry[] => {
	const seen = new Set<string>();
	return entries.flatMap((raw) => {
		const parsed = historyEntrySchema.safeParse(raw);
		if (!parsed.success || seen.has(parsed.data.expedition.id)) return [];
		seen.add(parsed.data.expedition.id);
		return [parsed.data];
	});
};

/**
 * Historique relu sur l'appareil. Contrairement à l'import, une entrée invalide
 * (carte retirée des données depuis, valeur modifiée à la main) est écartée
 * seule : elle n'emporte pas les 99 autres. Rien d'invalide n'est appliqué.
 */
export const storedHistorySchema = z.object({
	version: z.literal(HISTORY_VERSION),
	entries: z.pipe(
		z.array(z.unknown()).check(z.maxLength(HISTORY_LIMIT)),
		z.transform(keepValidEntries),
	),
});

export type StoredHistory = z.infer<typeof storedHistorySchema>;
