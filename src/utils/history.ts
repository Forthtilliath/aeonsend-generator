import type { StoredExpedition } from "../schemas/expedition";
import {
	HISTORY_LIMIT,
	HISTORY_VERSION,
	type HistoryEntry,
	type StoredHistory,
} from "../schemas/history";
import type { BattleResult, Expansion } from "../types";

export const RESULT_LABELS: Record<BattleResult, string> = {
	victory: "Victoire",
	defeat: "Défaite",
};

export const EMPTY_HISTORY: StoredHistory = {
	version: HISTORY_VERSION,
	entries: [],
};

/** Expéditions regardées par « Éviter les Némésis récentes ». */
export const RECENT_EXPEDITIONS = 5;

/** Némésis des `count` expéditions les plus récentes de l'historique. */
export const recentNemesisIds = (
	entries: readonly HistoryEntry[],
	count = RECENT_EXPEDITIONS,
): Set<string> =>
	new Set(
		entries
			.slice(0, count)
			.flatMap(({ expedition }) => expedition.battles.map((b) => b.nemesis)),
	);

const sameExpedition = (a: StoredExpedition, b: StoredExpedition): boolean =>
	JSON.stringify(a) === JSON.stringify(b);

/** Plus récentes d'abord, dans la limite de l'historique. */
const sortAndCap = (entries: HistoryEntry[]): HistoryEntry[] =>
	[...entries]
		.sort((a, b) => b.createdAt - a.createdAt)
		.slice(0, HISTORY_LIMIT);

/**
 * Enregistre l'expédition affichée : met à jour son entrée, ou en crée une
 * (nouveau tirage). Les boîtes notées sont celles cochées : les changer efface
 * l'expédition affichée, elles sont donc toujours celles du tirage. Renvoie
 * l'historique tel quel si rien ne change (relecture au chargement de la page).
 */
export const recordExpedition = (
	history: StoredHistory,
	expedition: StoredExpedition,
	expansions: Iterable<Expansion>,
	now: number,
): StoredHistory => {
	const existing = history.entries.find(
		(entry) => entry.expedition.id === expedition.id,
	);
	if (existing) {
		if (sameExpedition(existing.expedition, expedition)) return history;
		return {
			...history,
			entries: history.entries.map((entry) =>
				entry === existing ? { ...entry, expedition, updatedAt: now } : entry,
			),
		};
	}
	// Au tirage, les compteurs de chaque affrontement sont ceux de départ.
	const limits = {
		marketResets: Math.max(...expedition.battles.map((b) => b.remainingResets)),
		cardRerolls: Math.max(...expedition.battles.map((b) => b.remainingRerolls)),
	};
	const entry: HistoryEntry = {
		createdAt: now,
		updatedAt: now,
		expansions: [...expansions],
		limits,
		expedition,
	};
	return { ...history, entries: sortAndCap([entry, ...history.entries]) };
};

export const removeEntry = (
	history: StoredHistory,
	id: string,
): StoredHistory => ({
	...history,
	entries: history.entries.filter((entry) => entry.expedition.id !== id),
});

/**
 * Nouvelle partie sur la même expédition : mêmes Némésis, mages et marchés,
 * issues effacées, réinitialisations et relances rendues.
 */
export const replayEntry = (
	entry: HistoryEntry,
	id: string,
	now: number,
): HistoryEntry => ({
	...entry,
	createdAt: now,
	updatedAt: now,
	expedition: {
		...entry.expedition,
		id,
		battles: entry.expedition.battles.map(({ result: _, ...battle }) => ({
			...battle,
			remainingResets: entry.limits.marketResets,
			remainingRerolls: entry.limits.cardRerolls,
		})),
	},
});

export const addEntry = (
	history: StoredHistory,
	entry: HistoryEntry,
): StoredHistory => ({
	...history,
	entries: sortAndCap([entry, ...history.entries]),
});

export interface MergeResult {
	history: StoredHistory;
	added: number;
	updated: number;
}

/**
 * Ajoute les expéditions importées (déjà validées). Une expédition déjà connue
 * garde la version modifiée le plus récemment.
 */
export const mergeHistory = (
	history: StoredHistory,
	imported: HistoryEntry[],
): MergeResult => {
	const byId = new Map(
		history.entries.map((entry) => [entry.expedition.id, entry]),
	);
	let added = 0;
	let updated = 0;
	for (const entry of imported) {
		const current = byId.get(entry.expedition.id);
		if (!current) added++;
		else if (entry.updatedAt > current.updatedAt) updated++;
		else continue;
		byId.set(entry.expedition.id, entry);
	}
	return {
		history: { ...history, entries: sortAndCap([...byId.values()]) },
		added,
		updated,
	};
};

export type EntryStatus = "won" | "in-progress";

/** Terminée quand le dernier affrontement est gagné. */
export const entryStatus = (entry: HistoryEntry): EntryStatus =>
	entry.expedition.battles.at(-1)?.result === "victory" ? "won" : "in-progress";

export const countResults = (entry: HistoryEntry) => ({
	victories: entry.expedition.battles.filter((b) => b.result === "victory")
		.length,
	defeats: entry.expedition.battles.filter((b) => b.result === "defeat").length,
});
