import { describe, expect, test } from "bun:test";
import { revealedBattleCount } from "./reveal";

describe("revealedBattleCount", () => {
	test("rien de joué : seul le premier affrontement est visible", () => {
		expect(revealedBattleCount([{}, {}, {}, {}])).toBe(1);
	});

	test("une défaite ne révèle rien", () => {
		expect(revealedBattleCount([{ result: "defeat" }, {}, {}])).toBe(1);
	});

	test("chaque victoire révèle le suivant", () => {
		expect(revealedBattleCount([{ result: "victory" }, {}, {}])).toBe(2);
		expect(
			revealedBattleCount([{ result: "victory" }, { result: "victory" }, {}]),
		).toBe(3);
	});

	test("tout gagné : tout est visible, épilogue compris", () => {
		expect(
			revealedBattleCount([{ result: "victory" }, { result: "victory" }]),
		).toBe(2);
	});

	test("affrontement unique : toujours visible", () => {
		expect(revealedBattleCount([{}])).toBe(1);
	});
});
