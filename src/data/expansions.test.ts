import { describe, expect, test } from "bun:test";
import { allCards, allMages, allNemeses } from "./catalog";
import {
	ALL_EXPANSIONS,
	CREATION_EXPANSIONS,
	FORTH_BOX_1,
	isCreation,
	isStandalone,
	OFFICIAL_EXPANSIONS,
} from "./expansions";

describe("EXPANSION_WAVES", () => {
	test("chaque boîte n'apparaît que dans une seule vague", () => {
		expect(new Set(ALL_EXPANSIONS).size).toBe(ALL_EXPANSIONS.length);
	});

	test("toute boîte utilisée par les données est rangée dans une vague", () => {
		const used = new Set(
			[
				...Object.values(allCards).flat(),
				...allMages,
				...Object.values(allNemeses).flat(),
			]
				.map((item) => item.expansion)
				.filter((expansion) => expansion !== "Inconnue"),
		);
		for (const expansion of used) expect(ALL_EXPANSIONS).toContain(expansion);
	});

	test("créations : extensions non officielles, après les boîtes officielles", () => {
		expect(ALL_EXPANSIONS).toEqual([
			...OFFICIAL_EXPANSIONS,
			...CREATION_EXPANSIONS,
		]);
		expect(OFFICIAL_EXPANSIONS).not.toContain(FORTH_BOX_1);
		expect(isCreation(FORTH_BOX_1)).toBe(true);
		expect(isStandalone(FORTH_BOX_1)).toBe(false);
		expect(OFFICIAL_EXPANSIONS.some(isCreation)).toBe(false);
	});
});
