import { describe, expect, test } from "bun:test";
import { at } from "../testing/at";
import { biggestHistory, makeHistoryEntry } from "../testing/history";
import {
	HISTORY_FILE_FORMAT,
	HISTORY_LIMIT,
	historyEntrySchema,
	historyFileSchema,
	storedHistorySchema,
} from "./history";

const entry = (id: string) => makeHistoryEntry(id);

/** Entrée dont une carte du marché n'existe pas. */
const withUnknownCard = (id: string) => {
	const valid = entry(id);
	const battle = at(valid.expedition.battles, 0);
	return {
		...valid,
		expedition: {
			...valid.expedition,
			battles: [
				{
					...battle,
					supply: [{ ...at(battle.supply, 0), id: "INCONNUE" }],
				},
			],
		},
	};
};

describe("historyEntrySchema", () => {
	test("entrée valide acceptée, clés inconnues supprimées", () => {
		const parsed = historyEntrySchema.safeParse({
			...entry("a"),
			pirate: "<script>",
		});
		expect(parsed.success).toBe(true);
		expect(parsed.data && "pirate" in parsed.data).toBe(false);
	});

	test("boîte renommée remplacée, boîte inconnue refusée", () => {
		expect(
			historyEntrySchema.safeParse({ ...entry("a"), expansions: ["Inconnue"] })
				.success,
		).toBe(false);
	});

	test("issue d'affrontement : victoire, défaite ou absente, rien d'autre", () => {
		const valid = entry("a");
		const battle = at(valid.expedition.battles, 0);
		const withResult = (result: unknown) => ({
			...valid,
			expedition: { ...valid.expedition, battles: [{ ...battle, result }] },
		});
		expect(historyEntrySchema.safeParse(withResult("victory")).success).toBe(
			true,
		);
		expect(historyEntrySchema.safeParse(withResult("nulle")).success).toBe(
			false,
		);
	});
});

describe("storedHistorySchema", () => {
	test("une entrée invalide est écartée seule, les doublons aussi", () => {
		const parsed = storedHistorySchema.safeParse({
			version: 1,
			entries: [entry("a"), withUnknownCard("b"), entry("a"), entry("c")],
		});
		expect(parsed.data?.entries.map((e) => e.expedition.id)).toEqual([
			"a",
			"c",
		]);
	});

	test("version inconnue ou trop d'entrées : historique rejeté", () => {
		expect(
			storedHistorySchema.safeParse({ version: 2, entries: [] }).success,
		).toBe(false);
		expect(
			storedHistorySchema.safeParse({
				version: 1,
				entries: Array.from({ length: HISTORY_LIMIT + 1 }, () => ({})),
			}).success,
		).toBe(false);
	});
});

describe("historyFileSchema", () => {
	const file = (entries: unknown[]) => ({
		format: HISTORY_FILE_FORMAT,
		version: 1,
		entries,
	});

	test("une seule entrée invalide rejette tout le fichier", () => {
		expect(historyFileSchema.safeParse(file([entry("a")])).success).toBe(true);
		expect(
			historyFileSchema.safeParse(file([entry("a"), withUnknownCard("b")]))
				.success,
		).toBe(false);
	});

	test("deux fois la même expédition : fichier rejeté", () => {
		expect(
			historyFileSchema.safeParse(file([entry("a"), entry("a")])).success,
		).toBe(false);
	});
});

describe("volume", () => {
	test("100 expéditions au plus gros tiennent dans 2 Mo : le localStorage suffit", () => {
		const history = biggestHistory();
		expect(storedHistorySchema.safeParse(history).success).toBe(true);
		expect(JSON.stringify(history).length).toBeLessThan(2_000_000);
	});
});
