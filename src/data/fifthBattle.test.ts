import { describe, expect, test } from "bun:test";
import { fifthBattleNemeses } from "./catalog";
import { FIFTH_BATTLE_NEMESIS_IDS } from "./fifthBattle";

describe("Boss du 5e affrontement", () => {
	test("19 id distincts (section Battle 5 du wiki), tous connus", () => {
		expect(new Set(FIFTH_BATTLE_NEMESIS_IDS).size).toBe(19);
		expect(fifthBattleNemeses.map((n) => n.id)).toEqual([
			...FIFTH_BATTLE_NEMESIS_IDS,
		]);
	});
});
