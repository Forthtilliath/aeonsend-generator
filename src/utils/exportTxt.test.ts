import { describe, expect, test } from "bun:test";
import { allCards, allNemeses } from "../data/catalog";
import { allFoes, allFriends } from "../data/friendsFoes";
import { at } from "../testing/at";
import { makeBattle, makeExpedition, toSupplyCard } from "../testing/fixtures";
import type { Expedition } from "../types";
import { buildExpeditionText, expeditionFileName } from "./exportTxt";
import { formatCost, formatNemesisLife } from "./helpers";

const withBattles = (count: number) =>
	({ battles: Array.from({ length: count }) }) as unknown as Expedition;

describe("expeditionFileName", () => {
	const date = new Date(2026, 10, 8, 9, 5);

	test("names a campaign, with a local timestamp", () => {
		expect(expeditionFileName(withBattles(4), date)).toBe(
			"aeons-end-campagne-20261108-0905.txt",
		);
	});

	test("names a single battle", () => {
		expect(expeditionFileName(withBattles(1), date)).toBe(
			"aeons-end-affrontement-20261108-0905.txt",
		);
	});
});

describe("buildExpeditionText", () => {
	test("issue saisie : reprise sous la Némésis, absente sinon", () => {
		const text = buildExpeditionText(
			makeExpedition({
				battles: [makeBattle({ result: "victory" }), makeBattle({ number: 2 })],
			}),
		);
		expect(text).toContain("Issue : Victoire");
		expect(text.match(/Issue :/g)).toHaveLength(1);
	});

	test("pas à pas : la suite cachée ne figure pas dans le fichier", () => {
		const text = buildExpeditionText(
			makeExpedition({
				battles: [
					makeBattle({ nemesis: at(allNemeses[1], 0) }),
					makeBattle({ number: 2, tier: 2, nemesis: at(allNemeses[2], 0) }),
				],
				story: { intro: "Début.", transitions: ["Vers 2."], epilogue: "Fin." },
			}),
		);
		expect(text).toContain("AFFRONTEMENT 1");
		expect(text).not.toContain("AFFRONTEMENT 2");
		expect(text).not.toContain("Vers 2.");
		expect(text).not.toContain("Fin.");
		expect(text).toContain("encore 1 affrontement caché");
	});

	test("équipe retenue : mages marqués", () => {
		const battle = makeBattle();
		const [kept, other] = battle.mages;
		if (!kept || !other) throw new Error("deux mages attendus");
		const text = buildExpeditionText(
			makeExpedition({ battles: [{ ...battle, team: [kept.id] }] }),
		);
		expect(text).toContain(`${kept.name} (${kept.title}) [retenu]`);
		expect(text).not.toContain(`${other.name} (${other.title}) [retenu]`);
	});

	test("single battle: title, players, nemesis, mages and market", () => {
		const expedition = makeExpedition({ numPlayers: 1 });
		const battle = at(expedition.battles, 0);
		const text = buildExpeditionText(expedition);
		const lines = text.split("\n");

		expect(lines[0]).toBe("AEON'S END - AFFRONTEMENT UNIQUE");
		expect(lines).toContain("1 joueur");
		expect(lines).toContain(
			`  AFFRONTEMENT 1 (palier 1) : ${battle.nemesis.name.toUpperCase()}`,
		);
		expect(lines).toContain(
			`Difficulté : ${battle.nemesis.difficulty} | Vie : ${formatNemesisLife(battle.nemesis)}`,
		);
		expect(lines).toContain("MAGES (2 tirés) :");
		for (const mage of battle.mages) {
			expect(lines).toContain(`  - ${mage.name} (${mage.title})`);
		}
		expect(lines.filter((line) => line.endsWith("(Gemme)")).length).toBe(3);
		expect(lines.filter((line) => line.endsWith("(Relique)")).length).toBe(2);
		expect(lines.filter((line) => line.endsWith("(Sort)")).length).toBe(4);
		expect(lines.at(1)).toBe("=".repeat(63));
		expect(text.endsWith("Épilogue de test.\n")).toBe(true);
	});

	test("friend and foe, only when drawn", () => {
		const friend = at(allFriends, 0);
		const foe = at(allFoes, 0);
		const withThem = buildExpeditionText(
			makeExpedition({ battles: [makeBattle({ friend, foe })] }),
		).split("\n");
		expect(withThem).toContain(
			`AMI : ${friend.name}, ${friend.title} - ${friend.abilityTitle} (${friend.abilityCharge} charges)`,
		);
		expect(withThem).toContain(
			`ENNEMI : ${foe.name} - ${foe.abilityTitle} (${foe.abilityCharge} charges)`,
		);
		const without = buildExpeditionText(makeExpedition());
		expect(without).not.toContain("AMI :");
	});

	test("campaign: title, battle order and transitions between battles", () => {
		const tiers = [1, 2, 3, 4] as const;
		// Toutes gagnées : la campagne entière est révélée, épilogue compris.
		const expedition = makeExpedition({
			numPlayers: 3,
			battles: tiers.map((tier) =>
				makeBattle({
					number: tier,
					tier,
					nemesis: at(allNemeses[tier], 0),
					result: "victory",
				}),
			),
			story: {
				intro: "Début.",
				transitions: ["Vers 2.", "Vers 3.", "Vers 4."],
				epilogue: "Fin.",
			},
		});
		const text = buildExpeditionText(expedition);

		expect(text.startsWith("AEON'S END - CAMPAGNE DE 4 AFFRONTEMENTS")).toBe(
			true,
		);
		expect(text).toContain("3 joueurs");
		const positions = [
			"Début.",
			"AFFRONTEMENT 1 (palier 1)",
			"Vers 2.",
			"AFFRONTEMENT 2 (palier 2)",
			"Vers 3.",
			"AFFRONTEMENT 3 (palier 3)",
			"Vers 4.",
			"AFFRONTEMENT 4 (palier 4)",
			"Fin.",
		].map((part) => text.indexOf(part));
		expect(positions.every((pos) => pos >= 0)).toBe(true);
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
	});

	test("shows the develop cost of cards that have one", () => {
		const card =
			allCards.spells.find((c) => c.developCost !== undefined) ??
			allCards.gems.find((c) => c.developCost !== undefined) ??
			allCards.relics.find((c) => c.developCost !== undefined);
		if (!card) throw new Error("no card with a develop cost");
		const expedition = makeExpedition({
			battles: [makeBattle({ supply: [toSupplyCard(card, "spell", 1)] })],
		});
		expect(buildExpeditionText(expedition)).toContain(
			`  - ${card.name} - ${formatCost(card, card.cost)} (développer : ${formatCost(card, card.developCost ?? 0)}) Éther (Sort)`,
		);
	});
});
