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

	test("la complexité, quand elle est connue, va de 1 à 10", () => {
		for (const { complexity } of allMages) {
			if (complexity === undefined) continue;
			expect(Number.isInteger(complexity)).toBe(true);
			expect(complexity).toBeGreaterThanOrEqual(1);
			expect(complexity).toBeLessThanOrEqual(10);
		}
	});
});
