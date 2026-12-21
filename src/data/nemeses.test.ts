import { describe, expect, test } from "bun:test";
import type { Tier } from "../types";
import { allNemeses, NEMESIS_SOURCES } from "./catalog";
import { ALL_EXPANSIONS } from "./expansions";

const nemeses = Object.values(allNemeses).flat();

describe("Némésis", () => {
	test("id uniques (l'expédition enregistrée les retrouve par id)", () => {
		const ids = nemeses.map((nemesis) => nemesis.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	test("id en minuscules, chiffres et tirets", () => {
		const invalid = nemeses.filter(
			({ id }) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id),
		);
		expect(invalid.map(({ name }) => name)).toEqual([]);
	});

	test("chaque Némésis est rangée sous son palier", () => {
		for (const [tier, list] of Object.entries(allNemeses)) {
			for (const nemesis of list)
				expect(nemesis.tier).toBe(Number(tier) as Tier);
		}
	});

	test("boîte connue, nom anglais, difficulté de 1 à 10, vie positive si elle en a", () => {
		for (const nemesis of nemeses) {
			expect(ALL_EXPANSIONS).toContain(nemesis.expansion);
			expect(nemesis.nameEn?.length).toBeGreaterThan(0);
			expect(nemesis.difficulty).toBeGreaterThanOrEqual(1);
			expect(nemesis.difficulty).toBeLessThanOrEqual(10);
			if (nemesis.hp !== undefined) expect(nemesis.hp).toBeGreaterThan(0);
		}
	});

	for (const [file, list] of Object.entries(NEMESIS_SOURCES)) {
		test(`${file} : rangé par vague, boîte puis palier`, () => {
			const key = (index: number): number[] => {
				const nemesis = list[index];
				if (!nemesis) throw new Error(`index ${index} hors liste`);
				return [ALL_EXPANSIONS.indexOf(nemesis.expansion), nemesis.tier];
			};
			const misplaced = list
				.slice(1)
				.filter((_, i) => {
					const [boxA = 0, tierA = 0] = key(i);
					const [boxB = 0, tierB = 0] = key(i + 1);
					return boxB < boxA || (boxB === boxA && tierB < tierA);
				})
				.map(({ name }) => name);
			expect(misplaced).toEqual([]);
		});
	}
});
