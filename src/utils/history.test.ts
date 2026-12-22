import { describe, expect, test } from "bun:test";
import { allNemeses } from "../data/catalog";
import { toStoredExpedition } from "../schemas/expedition";
import { HISTORY_LIMIT, type HistoryEntry } from "../schemas/history";
import { at } from "../testing/at";
import { makeBattle, makeExpedition } from "../testing/fixtures";
import {
	addEntry,
	countResults,
	EMPTY_HISTORY,
	entryStatus,
	mergeHistory,
	RECENT_EXPEDITIONS,
	recentNemesisIds,
	recordExpedition,
	removeEntry,
	replayEntry,
} from "./history";

const stored = (id = "a", overrides = {}) =>
	toStoredExpedition(makeExpedition({ id, ...overrides }));

const entry = (id: string, createdAt: number, updatedAt = createdAt) =>
	({
		createdAt,
		updatedAt,
		expansions: ["Aeon's End"],
		limits: { marketResets: 1, cardRerolls: 2 },
		expedition: stored(id),
	}) satisfies HistoryEntry;

describe("recordExpedition", () => {
	test("nouveau tirage : entrée créée avec les boîtes et les compteurs de départ", () => {
		const history = recordExpedition(
			EMPTY_HISTORY,
			stored(),
			["Aeon's End"],
			10,
		);
		expect(history.entries).toHaveLength(1);
		const created = at(history.entries, 0);
		expect(created.createdAt).toBe(10);
		expect(created.expansions).toEqual(["Aeon's End"]);
		expect(created.limits).toEqual({ marketResets: 1, cardRerolls: 2 });
	});

	test("expédition inchangée : même objet, rien à écrire", () => {
		const history = recordExpedition(EMPTY_HISTORY, stored(), [], 10);
		expect(recordExpedition(history, stored(), [], 20)).toBe(history);
	});

	test("expédition modifiée : mise à jour, date de tirage et boîtes gardées", () => {
		const history = recordExpedition(
			EMPTY_HISTORY,
			stored(),
			["Aeon's End"],
			10,
		);
		const changed = stored("a", {
			battles: [makeBattle({ result: "victory" })],
		});
		const next = recordExpedition(history, changed, ["Les Profondeurs"], 20);
		const updated = at(next.entries, 0);
		expect(updated.createdAt).toBe(10);
		expect(updated.updatedAt).toBe(20);
		expect(updated.expansions).toEqual(["Aeon's End"]);
		expect(at(updated.expedition.battles, 0).result).toBe("victory");
	});

	test("au-delà de la limite, la plus ancienne est oubliée", () => {
		let history = EMPTY_HISTORY;
		for (let i = 0; i <= HISTORY_LIMIT; i++) {
			history = recordExpedition(history, stored(`e${i}`), [], i);
		}
		expect(history.entries).toHaveLength(HISTORY_LIMIT);
		expect(at(history.entries, 0).expedition.id).toBe(`e${HISTORY_LIMIT}`);
		expect(history.entries.some((e) => e.expedition.id === "e0")).toBe(false);
	});
});

describe("recentNemesisIds", () => {
	test("Némésis des dernières expéditions seulement", () => {
		const tiers = [1, 2, 3, 4] as const;
		const nemesisOf = (index: number) =>
			at(allNemeses[at(tiers, index % 4)], Math.floor(index / 4));
		const entries = Array.from({ length: RECENT_EXPEDITIONS + 1 }, (_, i) => ({
			...entry(`e${i}`, 100 - i),
			expedition: stored(`e${i}`, {
				battles: [makeBattle({ nemesis: nemesisOf(i) })],
			}),
		}));
		const recent = recentNemesisIds(entries);
		expect(recent.size).toBe(RECENT_EXPEDITIONS);
		expect(recent.has(nemesisOf(0).id)).toBe(true);
		expect(recent.has(nemesisOf(RECENT_EXPEDITIONS).id)).toBe(false);
		expect(recentNemesisIds([])).toEqual(new Set());
	});
});

describe("removeEntry, addEntry", () => {
	test("retire par id, ajoute en gardant le tri par date", () => {
		const history = addEntry(
			{ ...EMPTY_HISTORY, entries: [entry("b", 20)] },
			entry("a", 10),
		);
		expect(history.entries.map((e) => e.expedition.id)).toEqual(["b", "a"]);
		expect(
			removeEntry(history, "b").entries.map((e) => e.expedition.id),
		).toEqual(["a"]);
	});
});

describe("replayEntry", () => {
	test("nouvel id, issues effacées, compteurs rendus", () => {
		const played: HistoryEntry = {
			...entry("a", 10),
			expedition: stored("a", {
				battles: [
					makeBattle({
						result: "defeat",
						remainingResets: 0,
						remainingRerolls: 0,
					}),
				],
			}),
		};
		const copy = replayEntry(played, "b", 50);
		const battle = at(copy.expedition.battles, 0);
		expect(copy.expedition.id).toBe("b");
		expect(copy.createdAt).toBe(50);
		expect(battle.result).toBeUndefined();
		expect(battle.remainingResets).toBe(1);
		expect(battle.remainingRerolls).toBe(2);
		expect(battle.supply).toEqual(at(played.expedition.battles, 0).supply);
	});
});

describe("mergeHistory", () => {
	test("ajoute les inconnues, garde la version modifiée le plus récemment", () => {
		const history = { ...EMPTY_HISTORY, entries: [entry("a", 10, 30)] };
		const result = mergeHistory(history, [entry("a", 10, 20), entry("b", 15)]);
		expect(result.added).toBe(1);
		expect(result.updated).toBe(0);
		expect(at(result.history.entries, 1).updatedAt).toBe(30);

		const newer = mergeHistory(history, [entry("a", 10, 40)]);
		expect(newer.updated).toBe(1);
		expect(at(newer.history.entries, 0).updatedAt).toBe(40);
	});
});

describe("entryStatus, countResults", () => {
	test("gagnée quand le dernier affrontement est gagné", () => {
		const base = entry("a", 10);
		const withResults = (...results: ("victory" | "defeat" | undefined)[]) => ({
			...base,
			expedition: {
				...base.expedition,
				battles: results.map((result, i) => ({
					...at(base.expedition.battles, 0),
					number: i + 1,
					...(result && { result }),
				})),
			},
		});
		expect(entryStatus(withResults("victory", undefined))).toBe("in-progress");
		expect(entryStatus(withResults("defeat", "victory"))).toBe("won");
		expect(countResults(withResults("defeat", "victory", "victory"))).toEqual({
			victories: 2,
			defeats: 1,
		});
	});
});
