import { describe, expect, test } from "bun:test";
import { allFoes, allFriends } from "../data/friendsFoes";
import { at } from "../testing/at";
import { makeBattle, makeExpedition } from "../testing/fixtures";
import {
	buildShareUrl,
	MAX_SHARE_LENGTH,
	parseShareHash,
	SHARE_PREFIX,
	toSharedExpedition,
} from "./shareLink";

const BASE = "https://exemple.test/";
const REFUSED = "Lien de partage invalide : rien n'a été affiché.";

const expedition = makeExpedition({
	battles: [
		makeBattle({
			result: "victory",
			team: [],
			friend: at(allFriends, 0),
			foe: at(allFoes, 0),
		}),
		makeBattle({ number: 2, tier: 2, remainingResets: 0 }),
	],
});

/** Ancre d'un lien fabriqué à la main (contenu arbitraire). */
const hashOf = (payload: unknown): string =>
	SHARE_PREFIX + Buffer.from(JSON.stringify(payload)).toString("base64url");

const hashFromUrl = (url: string): string => url.slice(BASE.length);

describe("buildShareUrl / parseShareHash", () => {
	test("aller-retour : même campagne, nouvel id, sans issues", () => {
		const url = buildShareUrl(expedition, BASE);
		expect(url.startsWith(`${BASE}${SHARE_PREFIX}`)).toBe(true);
		expect(url).toMatch(/^[\w:/.#-]+$/);

		const result = parseShareHash(hashFromUrl(url));
		if (!result?.ok) throw new Error("lien refusé");
		const shared = result.expedition;
		expect(shared.id).not.toBe(expedition.id);
		expect(shared.numPlayers).toBe(expedition.numPlayers);
		expect(shared.marketConfig).toEqual(expedition.marketConfig);
		expect(shared.story.intro.length).toBeGreaterThan(0);
		shared.battles.forEach((battle, index) => {
			const source = at(expedition.battles, index);
			expect(battle.nemesis.id).toBe(source.nemesis.id);
			expect(battle.mages.map((m) => m.id)).toEqual(
				source.mages.map((m) => m.id),
			);
			expect(battle.supply.map((c) => [c.id, c.position])).toEqual(
				source.supply.map((c) => [c.id, c.position]),
			);
			expect(battle.supply.map((c) => c.criteria)).toEqual(
				source.supply.map((c) => c.criteria),
			);
			expect(battle.friend?.id).toBe(source.friend?.id);
			expect(battle.foe?.id).toBe(source.foe?.id);
			expect(battle.result).toBeUndefined();
			expect(battle.team).toBeUndefined();
			// Compteurs : le plus haut restant, pour chaque affrontement.
			expect(battle.remainingResets).toBe(1);
		});
	});

	test("forme courte : chaque carte pointe vers son emplacement", () => {
		const shared = toSharedExpedition(expedition);
		const slots = at(shared.b, 0).s.map(([, slot]) => slot);
		// FIXED_MARKET : gemmes en 0, reliques en 3, sorts en 5.
		expect(slots).toEqual([0, 0, 0, 3, 3, 5, 5, 5, 5]);
	});

	test("ancre étrangère : ce n'est pas un lien de partage", () => {
		expect(parseShareHash("")).toBeNull();
		expect(parseShareHash("#/autre")).toBeNull();
	});

	test.each([
		["vide", SHARE_PREFIX],
		["trop long", SHARE_PREFIX + "A".repeat(MAX_SHARE_LENGTH + 1)],
		["base64 invalide", `${SHARE_PREFIX}%%%`],
		[
			"pas du JSON",
			SHARE_PREFIX + Buffer.from("pas du json").toString("base64url"),
		],
		[
			"UTF-8 invalide",
			SHARE_PREFIX + Buffer.from([0xff, 0xfe]).toString("base64url"),
		],
		["version inconnue", hashOf({ ...toSharedExpedition(expedition), v: 2 })],
	])("refusé : %s", (_, hash) => {
		expect(parseShareHash(hash)).toEqual({ ok: false, error: REFUSED });
	});

	test("id inconnu : refusé, avec la raison", () => {
		const shared = toSharedExpedition(expedition);
		const result = parseShareHash(
			hashOf({ ...shared, b: [{ ...at(shared.b, 0), n: "inconnue" }] }),
		);
		expect(result).toEqual({
			ok: false,
			error: `${REFUSED} Némésis inconnu(e).`,
		});
	});

	test("carte rangée hors du marché : refusé", () => {
		const shared = toSharedExpedition(expedition);
		const result = parseShareHash(
			hashOf({ ...shared, m: shared.m.slice(0, 3) }),
		);
		expect(result).toEqual({
			ok: false,
			error: `${REFUSED} Carte rangée hors du marché.`,
		});
	});

	test("clés inconnues ignorées", () => {
		const result = parseShareHash(
			hashOf({ ...toSharedExpedition(expedition), pirate: "<script>" }),
		);
		expect(result?.ok).toBe(true);
	});
});
