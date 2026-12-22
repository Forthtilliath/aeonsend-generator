import { describe, expect, test } from "bun:test";
import { allNemeses, fifthBattleNemeses } from "../data/catalog";
import { ALL_EXPANSIONS } from "../data/expansions";
import { allFoes, allFriends } from "../data/friendsFoes";
import { marketTemplates } from "../data/marketTemplates";
import { at } from "../testing/at";
import type { SetupConfig } from "../types";
import {
	buildExpedition,
	drawFriendFoes,
	drawMages,
	getTiers,
	pickFifthBattleNemesis,
	pickNemesis,
} from "./expedition";
import { createSeededRandom } from "./seededRandom";

const owned = new Set(ALL_EXPANSIONS);
const market = marketTemplates.get("balanced")?.config ?? [];

const setup: SetupConfig = {
	numPlayers: 2,
	extraMages: 2,
	battleCount: 4,
	tier: 1,
	marketResets: 1,
	cardRerolls: 3,
	removeExcess: true,
	xaxosOutcast: false,
	friendsFoes: false,
	avoidRecentNemeses: false,
};

describe("getTiers", () => {
	test("campaign plays tiers 1 to 4, single battle plays the chosen tier", () => {
		expect(getTiers(setup)).toEqual([1, 2, 3, 4]);
		expect(getTiers({ ...setup, battleCount: 1, tier: 3 })).toEqual([3]);
		expect(getTiers({ ...setup, battleCount: 5 })).toEqual([1, 2, 3, 4]);
	});
});

describe("drawFriendFoes", () => {
	test("un par affrontement, sans doublon, dans les boîtes possédées", () => {
		const { drawn, fallback, repeated } = drawFriendFoes(
			allFriends,
			4,
			new Set(["Le Commencement"]),
		);
		expect(drawn).toHaveLength(4);
		expect(new Set(drawn.map((f) => f.id)).size).toBe(4);
		expect(drawn.every((f) => f.expansion === "Le Commencement")).toBe(true);
		expect(fallback).toBe(false);
		expect(repeated).toBe(false);
	});

	test("vivier trop petit : les mêmes reviennent, et c'est signalé", () => {
		const { drawn, repeated } = drawFriendFoes(
			allFoes,
			4,
			new Set(["The Caverns"]),
		);
		expect(drawn.map((f) => f.id)).toEqual(Array(4).fill("the-storm"));
		expect(repeated).toBe(true);
	});

	test("aucune boîte qui en contient : tirés parmi toutes, et c'est signalé", () => {
		const { drawn, fallback } = drawFriendFoes(
			allFriends,
			1,
			new Set(["Aeon's End"]),
		);
		expect(drawn).toHaveLength(1);
		expect(fallback).toBe(true);
	});
});

describe("buildExpedition", () => {
	test("amis et ennemis : un de chaque par affrontement si le réglage est actif", () => {
		const off = buildExpedition(setup, market, owned).expedition;
		expect(off.battles.some((b) => b.friend || b.foe)).toBe(false);

		const on = buildExpedition({ ...setup, friendsFoes: true }, market, owned);
		for (const battle of on.expedition.battles) {
			expect(battle.friend?.kind).toBe("friend");
			expect(battle.foe?.kind).toBe("foe");
		}
		expect(on.warnings).toEqual([]);
	});

	test("amis et ennemis absents des boîtes cochées : avertissement", () => {
		const { warnings } = buildExpedition(
			{ ...setup, friendsFoes: true },
			market,
			new Set(["Aeon's End"]),
		);
		expect(warnings.some((w) => w.includes("Aucun ami ou ennemi"))).toBe(true);
	});

	test("campaign: one nemesis per tier, in order", () => {
		const { expedition } = buildExpedition(setup, market, owned);
		expect(expedition.battles.map((b) => b.nemesis.tier)).toEqual([1, 2, 3, 4]);
		expect(expedition.story.transitions.length).toBe(3);
	});

	test("long campaign: tiers 1 to 4, then a fifth battle boss not faced yet", () => {
		const fifthIds = new Set(fifthBattleNemeses.map((n) => n.id));
		for (let seed = 0; seed < 20; seed++) {
			const { expedition, warnings } = buildExpedition(
				{ ...setup, battleCount: 5, friendsFoes: true },
				market,
				owned,
				{ random: createSeededRandom(seed) },
			);
			const [b1, b2, b3, b4, fifth] = expedition.battles;
			expect([b1, b2, b3, b4].map((b) => b?.tier)).toEqual([1, 2, 3, 4]);
			expect(fifth?.number).toBe(5);
			expect(fifthIds.has(fifth?.nemesis.id ?? "")).toBe(true);
			expect(fifth?.tier).toBe(fifth?.nemesis.tier ?? 1);
			expect(new Set(expedition.battles.map((b) => b.nemesis.id)).size).toBe(5);
			expect(expedition.battles.every((b) => b.friend && b.foe)).toBe(true);
			expect(expedition.story.transitions.length).toBe(4);
			expect(warnings.some((w) => w.includes("5e affrontement"))).toBe(false);
		}
	});

	test("fifth battle boss outside the owned boxes is drawn anyway, with a warning", () => {
		const { expedition, warnings } = buildExpedition(
			{ ...setup, battleCount: 5 },
			market,
			new Set(["Secrets Enfouis"]),
		);
		expect(expedition.battles).toHaveLength(5);
		expect(warnings.some((w) => w.includes("5e affrontement"))).toBe(true);
	});

	test("pickFifthBattleNemesis avoids nemeses already faced when it can", () => {
		const legacy = new Set(["Legacy"] as const);
		// Legacy n'a que deux boss du 5e affrontement : Deathmind et Xaxos.
		expect(
			pickFifthBattleNemesis(legacy, new Set(["deathmind"])).nemesis.id,
		).toBe("xaxos-ascended");
		const both = new Set(["deathmind", "xaxos-ascended"]);
		expect(
			["deathmind", "xaxos-ascended"].includes(
				pickFifthBattleNemesis(legacy, both).nemesis.id,
			),
		).toBe(true);
	});

	test("pickFifthBattleNemesis : déjà affrontée avant récente", () => {
		const legacy = new Set(["Legacy"] as const);
		// Deathmind déjà affronté, Xaxos récent : Xaxos, car il reste le seul neuf.
		expect(
			pickFifthBattleNemesis(
				legacy,
				new Set(["deathmind"]),
				() => 0,
				new Set(["xaxos-ascended"]),
			).nemesis.id,
		).toBe("xaxos-ascended");
		expect(
			pickFifthBattleNemesis(legacy, new Set(), () => 0, new Set(["deathmind"]))
				.nemesis.id,
		).toBe("xaxos-ascended");
	});

	test("pickNemesis écarte les récentes, sauf s'il n'en reste aucune autre", () => {
		const pool = allNemeses[1];
		const allButLast = new Set(pool.slice(0, -1).map((n) => n.id));
		for (const roll of [0, 0.5, 0.999_999]) {
			expect(pickNemesis(1, owned, () => roll, allButLast).nemesis).toBe(
				at(pool, pool.length - 1),
			);
		}
		const everyone = new Set(pool.map((n) => n.id));
		expect(pickNemesis(1, owned, () => 0, everyone).nemesis).toBe(at(pool, 0));
	});

	test("campagne sans les Némésis récentes", () => {
		const recentNemeses = new Set(
			[1, 2, 3, 4].map((tier) => at(allNemeses[tier as 1], 0).id),
		);
		for (let seed = 0; seed < 10; seed++) {
			const { expedition } = buildExpedition(setup, market, owned, {
				recentNemeses,
				random: createSeededRandom(seed),
			});
			expect(
				expedition.battles.some((b) => recentNemeses.has(b.nemesis.id)),
			).toBe(false);
		}
	});

	test("single battle uses the chosen tier", () => {
		const { expedition } = buildExpedition(
			{ ...setup, battleCount: 1, tier: 2 },
			market,
			owned,
		);
		expect(expedition.battles.length).toBe(1);
		expect(at(expedition.battles, 0).nemesis.tier).toBe(2);
		expect(expedition.story.transitions).toEqual([]);
	});

	test("draws players + extra mages for each battle, without duplicates", () => {
		const { expedition } = buildExpedition(setup, market, owned);
		expect(expedition.battles.length).toBe(4);
		for (const battle of expedition.battles) {
			expect(battle.mages.length).toBe(4);
			expect(new Set(battle.mages.map((m) => m.id)).size).toBe(4);
		}
	});

	test("each battle starts with the configured resets and rerolls", () => {
		const { expedition } = buildExpedition(setup, market, owned);
		for (const battle of expedition.battles) {
			expect(battle.remainingResets).toBe(1);
			expect(battle.remainingRerolls).toBe(3);
			expect(battle.supply.length).toBe(9);
		}
	});

	test("warns when a tier has no nemesis in the owned boxes", () => {
		const { warnings } = buildExpedition(setup, market, new Set());
		expect(warnings.some((w) => w.includes("némésis"))).toBe(true);
	});

	test("warns when mages come from boxes not owned", () => {
		const { warnings } = buildExpedition(setup, market, new Set());
		expect(warnings.some((w) => w.startsWith("Aucun mage"))).toBe(true);
		const full = buildExpedition(setup, market, owned);
		expect(full.warnings.some((w) => w.startsWith("Aucun mage"))).toBe(false);
	});

	test("warns when the market cannot be filled", () => {
		const { expedition, warnings } = buildExpedition(setup, market, new Set());
		expect(at(expedition.battles, 0).supply.length).toBeLessThan(9);
		expect(warnings.some((w) => w.startsWith("Marché incomplet"))).toBe(true);
		const full = buildExpedition(setup, market, owned);
		expect(full.warnings).toEqual([]);
	});

	test("gives each draw its own id", () => {
		const first = buildExpedition(setup, market, owned).expedition;
		const second = buildExpedition(setup, market, owned).expedition;
		expect(first.id).not.toBe(second.id);
	});
});

describe("tirage reproductible (hasard injecté)", () => {
	const draw = (seed: number, config: SetupConfig = setup) => {
		const { expedition, warnings } = buildExpedition(
			{ ...config, friendsFoes: true },
			market,
			owned,
			{ random: createSeededRandom(seed) },
		);
		// L'id reste unique à chaque tirage : seul le contenu est comparé.
		const { id: _id, ...content } = expedition;
		return { content, warnings };
	};

	test("même graine : même expédition (mages, Némésis, marché, histoire)", () => {
		expect(draw(42)).toEqual(draw(42));
		expect(draw(7, { ...setup, battleCount: 1, tier: 3 })).toEqual(
			draw(7, { ...setup, battleCount: 1, tier: 3 }),
		);
	});

	test("graines différentes : expéditions différentes", () => {
		expect(draw(1).content).not.toEqual(draw(2).content);
	});

	test("le hasard fourni décide du tirage", () => {
		const pool = allNemeses[1];
		expect(pickNemesis(1, owned, () => 0).nemesis).toBe(at(pool, 0));
		expect(pickNemesis(1, owned, () => 0.999_999).nemesis).toBe(
			at(pool, pool.length - 1),
		);
	});
});

describe("drawMages", () => {
	test("never draws more mages than available", () => {
		expect(drawMages(500, owned).mages.length).toBeLessThan(500);
	});

	test("falls back to every box when the owned ones have no mage", () => {
		const { mages, fallback } = drawMages(4, new Set(["Secrets Enfouis"]));
		expect(fallback).toBe(true);
		expect(mages.length).toBe(4);
		expect(drawMages(4, owned).fallback).toBe(false);
	});
});
