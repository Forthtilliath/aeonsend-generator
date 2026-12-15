import { describe, expect, test } from "bun:test";
import { slugify } from "../utils/slug";
import { allMages } from "./catalog";
import { PHASE_LABELS } from "./phases";

describe("mages", () => {
	test("chaque nom donne un fichier de plateau distinct (homonymes suffixés par leur boîte)", () => {
		const slugs = allMages.map((mage) => slugify(mage.name));
		expect(new Set(slugs).size).toBe(slugs.length);
	});

	test("chaque mage a au moins une brèche et un pouvoir activable", () => {
		for (const mage of allMages) {
			expect(mage.breachs.some((breach) => breach !== "none")).toBe(true);
			expect(Number.isInteger(mage.abilityCharge)).toBe(true);
			expect(mage.abilityCharge).toBeGreaterThan(0);
			expect(PHASE_LABELS[mage.abilityPhase]).toBeTruthy();
			expect(mage.abilityDescription.trim()).toBeTruthy();
		}
	});

	test("main et pioche de départ, saisies pour chaque mage, comptent 5 cartes chacune", () => {
		for (const mage of allMages) {
			const { startingHand, startingDeck } = mage;
			expect({
				mage: mage.name,
				entered: !!startingHand && !!startingDeck,
			}).toEqual({
				mage: mage.name,
				entered: true,
			});
			for (const cards of [startingHand, startingDeck]) {
				if (!cards) continue;
				for (const card of cards) {
					expect(Number.isInteger(card.count)).toBe(true);
					expect(card.count).toBeGreaterThan(0);
					expect(card.name.trim()).toBe(card.name);
					expect(card.name).toBeTruthy();
				}
				const total = cards.reduce((sum, card) => sum + card.count, 0);
				expect({ mage: mage.name, total }).toEqual({
					mage: mage.name,
					total: 5,
				});
			}
		}
	});

	test("la complexité, quand elle est connue, va de 1 à 10", () => {
		for (const { complexity } of allMages) {
			if (complexity === undefined) continue;
			expect(Number.isInteger(complexity)).toBe(true);
			expect(complexity).toBeGreaterThanOrEqual(1);
			expect(complexity).toBeLessThanOrEqual(10);
		}
	});
});
