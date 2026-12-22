import { describe, expect, test } from "bun:test";
import { allMages } from "../data/catalog";
import { ALL_EXPANSIONS } from "../data/expansions";
import { marketTemplates } from "../data/marketTemplates";
import { at } from "../testing/at";
import type { SetupConfig } from "../types";
import { buildExpedition } from "../utils/expedition";
import {
	fromStoredExpedition,
	type StoredExpedition,
	storedExpeditionSchema,
	toStoredExpedition,
} from "./expedition";

const setup: SetupConfig = {
	numPlayers: 4,
	extraMages: 3,
	battleCount: 5,
	tier: 1,
	marketResets: 2,
	cardRerolls: 3,
	removeExcess: true,
	xaxosOutcast: false,
	// Actif : l'aller-retour couvre aussi l'ami et l'ennemi de chaque affrontement.
	friendsFoes: true,
	avoidRecentNemeses: false,
};
const market = marketTemplates.get("balanced")?.config ?? [];
const { expedition } = buildExpedition(setup, market, new Set(ALL_EXPANSIONS));
const stored = toStoredExpedition(expedition);

/** Copie modifiée de la forme enregistrée, passée par JSON comme le localStorage. */
const tampered = (change: (copy: StoredExpedition) => void): unknown => {
	const copy = JSON.parse(JSON.stringify(stored)) as StoredExpedition;
	change(copy);
	return copy;
};
const accepted = (value: unknown) =>
	storedExpeditionSchema.safeParse(value).success;

describe("expédition enregistrée", () => {
	test("aller-retour : l'expédition relue est identique", () => {
		const parsed = storedExpeditionSchema.safeParse(
			JSON.parse(JSON.stringify(stored)),
		);
		if (!parsed.success || !parsed.data) throw new Error("rejetée");
		expect(fromStoredExpedition(parsed.data)).toEqual(expedition);
	});

	test("forme réduite : des id, pas les textes des cartes", () => {
		const json = JSON.stringify(stored);
		const card = at(at(expedition.battles, 0).supply, 0);
		expect(json).not.toContain(card.description);
		expect(json.length).toBeLessThan(12_000);
	});

	test("expédition sans ami ni ennemi (réglage coupé, ou enregistrée avant) acceptée", () => {
		expect(
			accepted(
				tampered((copy) => {
					for (const battle of copy.battles) {
						delete battle.friend;
						delete battle.foe;
					}
				}),
			),
		).toBe(true);
	});

	test("équipe retenue : aller-retour", () => {
		const battle = at(expedition.battles, 0);
		const withTeam = {
			...expedition,
			battles: [
				{ ...battle, team: battle.mages.slice(0, 2).map((mage) => mage.id) },
				...expedition.battles.slice(1),
			],
		};
		const parsed = storedExpeditionSchema.safeParse(
			JSON.parse(JSON.stringify(toStoredExpedition(withTeam))),
		);
		if (!parsed.success || !parsed.data) throw new Error("rejetée");
		expect(fromStoredExpedition(parsed.data)).toEqual(withTeam);
	});

	test("null (aucune expédition) est accepté", () => {
		expect(accepted(null)).toBe(true);
	});

	const rejected: Record<string, (copy: StoredExpedition) => void> = {
		"carte inconnue": (copy) => {
			at(at(copy.battles, 0).supply, 0).id = "XX99";
		},
		"ami inconnu": (copy) => {
			at(copy.battles, 0).friend = "inconnu";
		},
		"ennemi rangé à la place de l'ami": (copy) => {
			at(copy.battles, 0).friend = at(copy.battles, 0).foe;
		},
		"mage inconnu": (copy) => {
			at(copy.battles, 0).mages[0] = "inconnu";
		},
		"Némésis inconnue": (copy) => {
			at(copy.battles, 0).nemesis = "<script>";
		},
		"version inconnue": (copy) => {
			(copy as { version: number }).version = 2;
		},
		"relances hors bornes": (copy) => {
			at(copy.battles, 0).remainingRerolls = 99;
		},
		"plus d'affrontements que la campagne longue": (copy) => {
			copy.battles.push(at(copy.battles, 0));
		},
		"marché trop grand": (copy) => {
			const battle = at(copy.battles, 0);
			battle.supply = [...battle.supply, ...battle.supply];
		},
		"histoire démesurée": (copy) => {
			copy.story.intro = "x".repeat(5000);
		},
		"aucun affrontement": (copy) => {
			copy.battles = [];
		},
		"équipe : mage absent du tirage": (copy) => {
			// Un mage connu, mais pas tiré pour cet affrontement (le tirage est
			// au hasard : un mage d'un autre affrontement pourrait y figurer aussi).
			const drawn = new Set(at(copy.battles, 0).mages);
			const absent = allMages.find((mage) => !drawn.has(mage.id));
			at(copy.battles, 0).team = [absent?.id ?? ""];
		},
		"équipe : mage en double": (copy) => {
			const mage = at(at(copy.battles, 0).mages, 0);
			at(copy.battles, 0).team = [mage, mage];
		},
		"équipe plus nombreuse que les joueurs": (copy) => {
			copy.numPlayers = 1;
			at(copy.battles, 0).team = at(copy.battles, 0).mages.slice(0, 2);
		},
	};
	for (const [label, change] of Object.entries(rejected)) {
		test(`rejetée en bloc : ${label}`, () => {
			expect(accepted(tampered(change))).toBe(false);
		});
	}

	test("clés inconnues supprimées, rien n'est pollué", () => {
		const parsed = storedExpeditionSchema.safeParse(
			JSON.parse(
				JSON.stringify({ ...stored, extra: 1 }).replace(
					"{",
					'{"__proto__":{"polluted":1},',
				),
			),
		);
		expect(parsed.success).toBe(true);
		if (parsed.success) expect(parsed.data).not.toHaveProperty("extra");
		expect(({} as Record<string, unknown>).polluted).toBeUndefined();
	});
});
