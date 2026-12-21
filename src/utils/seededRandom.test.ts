import { describe, expect, test } from "bun:test";
import { marketTemplates } from "../data/marketTemplates";
import { at } from "../testing/at";
import { createSeededRandom } from "./seededRandom";
import { generateSupply, rerollSupplyCard } from "./supply";

const sequence = (seed: number, length = 5): number[] => {
	const random = createSeededRandom(seed);
	return Array.from({ length }, random);
};

describe("createSeededRandom", () => {
	test("même graine, même suite", () => {
		expect(sequence(123)).toEqual(sequence(123));
	});

	test("graines différentes, suites différentes", () => {
		expect(sequence(1)).not.toEqual(sequence(2));
	});

	test("nombres dans [0, 1), assez bien répartis", () => {
		const values = sequence(2026, 10_000);
		expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
		// Moyenne proche de 0,5 et chaque dixième de [0, 1) bien représenté.
		const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
		expect(Math.abs(mean - 0.5)).toBeLessThan(0.02);
		const deciles = Array.from({ length: 10 }, () => 0);
		for (const v of values)
			deciles[Math.floor(v * 10)] = (deciles[Math.floor(v * 10)] ?? 0) + 1;
		expect(Math.min(...deciles)).toBeGreaterThan(850);
	});
});

describe("marché reproductible", () => {
	const market = marketTemplates.get("balanced")?.config ?? [];

	test("même graine : même marché, même relance", () => {
		const draw = (seed: number) => {
			const random = createSeededRandom(seed);
			const supply = generateSupply(market, { random });
			const position = at(supply, 0).position;
			return {
				supply,
				rerolled: rerollSupplyCard(supply, position, true, { random }),
			};
		};
		expect(draw(99)).toEqual(draw(99));
		expect(draw(99).supply).not.toEqual(draw(100).supply);
	});
});
