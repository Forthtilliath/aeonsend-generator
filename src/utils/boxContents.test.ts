import { describe, expect, test } from "bun:test";
import { allCards, allMages, allNemeses } from "../data/catalog";
import { ALL_EXPANSIONS, FORTH_BOX_1 } from "../data/expansions";
import { allFoes, allFriends } from "../data/friendsFoes";
import type { Mage } from "../types";
import {
	getBoxContents,
	getFriendFoeGaps,
	getMageGaps,
	listBoxes,
} from "./boxContents";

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
		expect(total((b) => b.friends.length)).toBe(allFriends.length);
		expect(total((b) => b.foes.length)).toBe(allFoes.length);
	});

	test("amis et ennemis rattachés à leur boîte (Le Commencement : 4 et 4)", () => {
		const box = getBoxContents("Le Commencement");
		expect(box.friends.map((f) => f.nameEn)).toEqual([
			"Adelheim, the Blacksmith",
			"Dalana, the Healer",
			"Fawn, the Alchemist",
			"Myrna, the Scholar",
		]);
		expect(box.foes).toHaveLength(4);
		expect(getBoxContents("Aeon's End").friends).toEqual([]);
	});

	test("boîte de créations : 3 mages, 11 amis et 11 ennemis", () => {
		const box = getBoxContents(FORTH_BOX_1);
		expect(box.mages.map((m) => m.name)).toEqual(["Forth", "Lyra", "Nathalia"]);
		expect(box.friends).toHaveLength(11);
		expect(box.foes).toHaveLength(11);
		expect(box.friends.every((f) => getFriendFoeGaps(f).length === 0)).toBe(
			true,
		);
	});

	test("manque d'un ami ou d'un ennemi : textes de ses cartes", () => {
		const [friend] = allFriends;
		if (!friend) throw new Error("aucun ami");
		expect(getFriendFoeGaps(friend)).toEqual(["textes des cartes"]);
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
