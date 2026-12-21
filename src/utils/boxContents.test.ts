import { describe, expect, test } from "bun:test";
import { allCards, allMages, allNemeses } from "../data/catalog";
import { ALL_EXPANSIONS } from "../data/expansions";
import type { Mage } from "../types";
import { getBoxContents, getMageGaps, listBoxes } from "./boxContents";

describe("boxContents", () => {
	test("chaque élément du jeu apparaît dans une et une seule boîte listée", () => {
		const boxes = listBoxes().map(getBoxContents);
		const total = (pick: (b: (typeof boxes)[number]) => number) =>
			boxes.reduce((sum, box) => sum + pick(box), 0);
		expect(total((b) => b.mages.length)).toBe(allMages.length);
		expect(total((b) => b.nemeses.length)).toBe(
			Object.values(allNemeses).flat().length,
		);
		expect(total((b) => b.cardCount)).toBe(
			allCards.gems.length + allCards.relics.length + allCards.spells.length,
		);
	});

	test("boîtes dans l'ordre des vagues, « Inconnue » à la fin si utilisée", () => {
		const boxes = listBoxes();
		expect(boxes.slice(0, ALL_EXPANSIONS.length)).toEqual(ALL_EXPANSIONS);
		expect(boxes.length - ALL_EXPANSIONS.length).toBeLessThanOrEqual(1);
	});

	test("cartes rangées par type puis par coût croissant", () => {
		const { cards } = getBoxContents("Aeon's End");
		for (const [type, list] of Object.entries(cards)) {
			expect(list.every((card) => card.type === type)).toBe(true);
			const costs = list.map((card) => card.cost);
			expect(costs).toEqual([...costs].sort((a, b) => a - b));
		}
	});

	test("manques d'un mage : plateau, départ, cartes propres", () => {
		const mage = {
			id: "inconnu",
			name: "Mage inventé",
			expansion: "Aeon's End",
		} as Mage;
		expect(getMageGaps(mage)).toEqual([
			"plateau",
			"main de départ",
			"pioche de départ",
			"cartes du mage",
		]);
	});
});
