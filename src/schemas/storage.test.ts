import { describe, expect, test } from "bun:test";
import { randomId } from "@forthtilliath/ts-kit";
import { defaultCustomMarket } from "../data/marketTemplates";
import {
	marketConfigSchema,
	ownedExpansionsSchema,
	selectedMarketSchema,
	setupConfigSchema,
	userPresetsSchema,
} from "./storage";

const preset = { id: "a", name: "Mon marché", config: defaultCustomMarket };

describe("userPresetsSchema", () => {
	test("accepts a valid preset and strips unknown keys", () => {
		const result = userPresetsSchema.parse([{ ...preset, extra: "x" }]);
		expect(result[0]).toEqual(preset);
	});

	test("rejects the whole list on a single bad entry", () => {
		const bad = { ...preset, config: defaultCustomMarket.slice(0, 8) };
		expect(userPresetsSchema.safeParse([preset, bad]).success).toBe(false);
	});

	test("rejects out-of-range costs and inverted ranges", () => {
		const withSlot = (slot: unknown) => [
			{ ...preset, config: [slot, ...defaultCustomMarket.slice(1)] },
		];
		expect(
			userPresetsSchema.safeParse(
				withSlot({ type: "gem", operator: "<=", cost: 42 }),
			).success,
		).toBe(false);
		expect(
			userPresetsSchema.safeParse(
				withSlot({ type: "gem", operator: "range", cost: 6, costMax: 2 }),
			).success,
		).toBe(false);
	});

	test("trims names and rejects blank ones", () => {
		const [trimmed] = userPresetsSchema.parse([{ ...preset, name: "  A  " }]);
		expect(trimmed?.name).toBe("A");
		expect(
			userPresetsSchema.safeParse([{ ...preset, name: "   " }]).success,
		).toBe(false);
	});

	test("rejects over-long names", () => {
		expect(
			userPresetsSchema.safeParse([{ ...preset, name: "x".repeat(41) }])
				.success,
		).toBe(false);
	});
});

describe("selectedMarketSchema", () => {
	test("accepts template ids, custom and preset ids", () => {
		// randomId() sans crypto.randomUUID (hors HTTPS) : « id-<hex>-<hex> ».
		const fallbackId = "id-19a5f3c2e10-8f3a2b1c";
		for (const id of ["balanced", "custom", randomId(), fallbackId]) {
			expect(selectedMarketSchema.safeParse(id).success).toBe(true);
		}
	});

	test("rejects empty, over-long or non-string ids", () => {
		for (const id of ["", "x".repeat(65), "<script>", 42, null]) {
			expect(selectedMarketSchema.safeParse(id).success).toBe(false);
		}
	});
});

describe("marketConfigSchema", () => {
	test("accepts the default custom market", () => {
		expect(marketConfigSchema.safeParse(defaultCustomMarket).success).toBe(
			true,
		);
	});

	test("rejects a market without exactly 9 slots", () => {
		expect(
			marketConfigSchema.safeParse(defaultCustomMarket.slice(0, 8)).success,
		).toBe(false);
		expect(
			marketConfigSchema.safeParse([
				...defaultCustomMarket,
				defaultCustomMarket[0],
			]).success,
		).toBe(false);
	});
});

describe("ownedExpansionsSchema", () => {
	test("rejects unknown expansions", () => {
		expect(ownedExpansionsSchema.safeParse(["Aeon's End"]).success).toBe(true);
		expect(ownedExpansionsSchema.safeParse(["Inventée"]).success).toBe(false);
	});

	test("renames boxes saved under their former name", () => {
		expect(
			ownedExpansionsSchema.parse([
				"Le Commencement",
				"Les Cavernes",
				"Les Abysses",
			]),
		).toEqual(["Le Commencement", "The Caverns", "The Abyss"]);
		expect(ownedExpansionsSchema.safeParse(["constructor"]).success).toBe(
			false,
		);
	});

	test("drops hidden boxes instead of rejecting the selection", () => {
		expect(
			ownedExpansionsSchema.parse([
				"Aeon's End",
				"System Overload",
				"The Wastes",
			]),
		).toEqual(["Aeon's End"]);
	});

	test("adds the default base box when no standalone box is owned", () => {
		expect(ownedExpansionsSchema.parse([])).toEqual(["Aeon's End"]);
		expect(ownedExpansionsSchema.parse(["Le Vide", "Origins"])).toEqual([
			"Aeon's End",
			"Le Vide",
			"Origins",
		]);
		expect(ownedExpansionsSchema.parse(["Legacy", "Le Vide"])).toEqual([
			"Legacy",
			"Le Vide",
		]);
	});
});

describe("setupConfigSchema", () => {
	const setup = {
		numPlayers: 2,
		extraMages: 1,
		battleCount: 4,
		tier: 1,
		marketResets: 1,
		cardRerolls: 2,
		removeExcess: true,
	};

	test("accepts a valid setup", () => {
		expect(setupConfigSchema.safeParse(setup).success).toBe(true);
	});

	test("defaults xaxosOutcast to false for settings saved before it existed", () => {
		expect(setupConfigSchema.parse(setup).xaxosOutcast).toBe(false);
		expect(
			setupConfigSchema.parse({ ...setup, xaxosOutcast: true }).xaxosOutcast,
		).toBe(true);
		expect(
			setupConfigSchema.safeParse({ ...setup, xaxosOutcast: "oui" }).success,
		).toBe(false);
	});

	test("defaults friendsFoes to false for settings saved before it existed", () => {
		expect(setupConfigSchema.parse(setup).friendsFoes).toBe(false);
		expect(
			setupConfigSchema.parse({ ...setup, friendsFoes: true }).friendsFoes,
		).toBe(true);
		expect(
			setupConfigSchema.safeParse({ ...setup, friendsFoes: 1 }).success,
		).toBe(false);
	});

	test("rejects out-of-bounds values", () => {
		expect(
			setupConfigSchema.safeParse({ ...setup, numPlayers: 5 }).success,
		).toBe(false);
		expect(
			setupConfigSchema.safeParse({ ...setup, extraMages: 4 }).success,
		).toBe(false);
		expect(
			setupConfigSchema.safeParse({ ...setup, marketResets: 3 }).success,
		).toBe(false);
		expect(
			setupConfigSchema.safeParse({ ...setup, cardRerolls: 4 }).success,
		).toBe(false);
		expect(
			setupConfigSchema.safeParse({ ...setup, battleCount: 2 }).success,
		).toBe(false);
		expect(setupConfigSchema.safeParse({ ...setup, tier: 0 }).success).toBe(
			false,
		);
	});
});
