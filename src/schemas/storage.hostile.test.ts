import { describe, expect, test } from "bun:test";
import { defaultCustomMarket } from "../data/marketTemplates";
import {
	cardBansSchema,
	marketConfigSchema,
	ownedExpansionsSchema,
	selectedMarketSchema,
	setupConfigSchema,
	userPresetsSchema,
} from "./storage";

// Valeurs hostiles, telles qu'un localStorage modifié à la main ou par une
// extension pourrait les rendre : elles passent par JSON.parse, comme dans
// usePersistentState, avant d'arriver aux schémas.

const SCHEMAS = {
	setupConfig: setupConfigSchema,
	ownedExpansions: ownedExpansionsSchema,
	cardBans: cardBansSchema,
	customMarket: marketConfigSchema,
	userMarketPresets: userPresetsSchema,
	selectedMarket: selectedMarketSchema,
};

const validSetup = {
	numPlayers: 2,
	extraMages: 2,
	battleCount: 4,
	tier: 1,
	marketResets: 1,
	cardRerolls: 2,
	removeExcess: true,
	xaxosOutcast: false,
	friendsFoes: false,
};
const preset = { id: "a", name: "Mon marché", config: defaultCustomMarket };

const deeplyNested = JSON.parse(`${"[".repeat(5000)}${"]".repeat(5000)}`);
const HOSTILE_VALUES: unknown[] = [
	null,
	0,
	-1,
	1e308,
	"",
	"x".repeat(100_000),
	true,
	[],
	{},
	deeplyNested,
	JSON.parse('{"__proto__": {"polluted": true}}'),
	Array.from({ length: 100_000 }, () => "Aeon's End"),
];

describe("valeurs hostiles du localStorage", () => {
	test("aucun schéma ne lève d'exception, quelle que soit la valeur", () => {
		for (const [name, schema] of Object.entries(SCHEMAS)) {
			for (const value of HOSTILE_VALUES) {
				let thrown: unknown = null;
				try {
					schema.safeParse(value);
				} catch (error) {
					thrown = error;
				}
				expect({ name, thrown }).toEqual({ name, thrown: null });
			}
		}
	});

	test("__proto__, constructor et prototype ne polluent rien", () => {
		const keys = ["__proto__", "constructor", "prototype"];
		for (const key of keys) {
			const raw = JSON.parse(
				JSON.stringify(validSetup).replace(
					/}$/,
					`,${JSON.stringify(key)}:{"polluted":true}}`,
				),
			);
			const result = setupConfigSchema.parse(raw) as Record<string, unknown>;
			expect(Object.hasOwn(result, key)).toBe(false);
			expect(result.polluted).toBeUndefined();
		}
		const presets = JSON.parse(
			`[{"id":"a","name":"x","config":${JSON.stringify(defaultCustomMarket)},"__proto__":{"polluted":true}}]`,
		);
		const parsedPresets = userPresetsSchema.parse(presets);
		expect(Object.hasOwn(parsedPresets[0] ?? {}, "__proto__")).toBe(false);
		expect(({} as Record<string, unknown>).polluted).toBeUndefined();
	});

	test("refuse les tailles démesurées", () => {
		const tooMany = (count: number, item: unknown) =>
			Array.from({ length: count }, () => item);
		expect(
			ownedExpansionsSchema.safeParse(tooMany(100_000, "Aeon's End")).success,
		).toBe(false);
		expect(
			cardBansSchema.safeParse({ banned: tooMany(100_000, "AE01") }).success,
		).toBe(false);
		expect(cardBansSchema.safeParse({ banned: ["x".repeat(81)] }).success).toBe(
			false,
		);
		expect(userPresetsSchema.safeParse(tooMany(51, preset)).success).toBe(
			false,
		);
		expect(
			userPresetsSchema.safeParse([{ ...preset, name: "x".repeat(10_000) }])
				.success,
		).toBe(false);
		expect(
			userPresetsSchema.safeParse([{ ...preset, id: "x".repeat(65) }]).success,
		).toBe(false);
	});

	test("refuse un identifiant de marché qui n'est pas un simple mot", () => {
		for (const value of ["x".repeat(65), "../custom", "<script>", "a b", ""]) {
			expect(selectedMarketSchema.safeParse(value).success).toBe(false);
		}
	});

	test("refuse les nombres non entiers ou mal typés", () => {
		for (const numPlayers of [2.5, "2", 1e308, -0.5, null]) {
			expect(
				setupConfigSchema.safeParse({ ...validSetup, numPlayers }).success,
			).toBe(false);
		}
	});
});
