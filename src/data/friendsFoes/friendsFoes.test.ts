import { describe, expect, test } from "bun:test";
import { ALL_EXPANSIONS } from "../expansions";
import { allFoes, allFriends, FRIEND_FOE_FILES } from "./index";

const all = [...allFriends, ...allFoes];

/** Balises permises dans les textes (syntaxe des CSV nanDECK, cf. cardText.ts). */
const ALLOWED_TAG = /^<\/?(?:br|b|i|small)>$/;

describe("Amis et ennemis", () => {
	test("11 amis et 11 ennemis officiels (page Friends and Foes du wiki)", () => {
		expect(allFriends).toHaveLength(11);
		expect(allFoes).toHaveLength(11);
	});

	test("amis rangés en amis, ennemis en ennemis ; seul un ami a un titre", () => {
		expect(allFriends.every((f) => f.kind === "friend" && f.title)).toBe(true);
		expect(allFoes.every((f) => f.kind === "foe" && !f.title)).toBe(true);
	});

	test("id uniques, en minuscules, chiffres et tirets", () => {
		const ids = all.map((f) => f.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toEqual(
			[],
		);
	});

	test("boîte connue, nom anglais, charges de 1 à 10, paquet de 4 cartes distinctes", () => {
		for (const f of all) {
			expect(ALL_EXPANSIONS).toContain(f.expansion);
			expect(f.nameEn.length).toBeGreaterThan(0);
			expect(f.abilityCharge).toBeGreaterThanOrEqual(1);
			expect(f.abilityCharge).toBeLessThanOrEqual(10);
			expect(new Set(f.deck.map((c) => c.nameEn)).size).toBe(4);
			for (const c of [...f.deck, ...(f.extraCards ?? [])]) {
				expect(c.name.length).toBeGreaterThan(0);
				expect(c.nameEn.length).toBeGreaterThan(0);
			}
		}
	});

	test("textes dans la syntaxe des CSV nanDECK", () => {
		const offenders = all
			.filter((f) =>
				[f.abilityDescription, f.setup ?? "", f.rule ?? ""].some(
					(text) =>
						/\n|Ether|(?:\d|jetons?) Éther|\. OU/.test(text) ||
						text.match(/<[^>]*>/g)?.some((tag) => !ALLOWED_TAG.test(tag)),
				),
			)
			.map((f) => f.id);
		expect(offenders).toEqual([]);
	});

	for (const [file, { friends, foes }] of Object.entries(FRIEND_FOE_FILES)) {
		test(`${file} : rangé par boîte, dans l'ordre des vagues`, () => {
			for (const list of [friends, foes]) {
				const order = list.map((f) => ALL_EXPANSIONS.indexOf(f.expansion));
				expect(order).toEqual([...order].sort((a, b) => a - b));
			}
		});
	}
});
