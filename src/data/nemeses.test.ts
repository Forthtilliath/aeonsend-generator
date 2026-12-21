import { describe, expect, test } from "bun:test";
import { allNemeses } from "./catalog";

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
			for (const nemesis of list) expect(nemesis.tier).toBe(Number(tier));
		}
	});
});
