import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { ALL_EXPANSIONS } from "../data/expansions";
import { marketTemplates } from "../data/marketTemplates";
import { toStoredExpedition } from "../schemas/expedition";
import { at } from "../testing/at";
import { makeExpedition } from "../testing/fixtures";
import type { Expansion, SetupConfig } from "../types";
import { ALL_CARDS } from "../utils/cardBans";
import { STORAGE_KEYS } from "../utils/storageKeys";
import { useExpedition } from "./useExpedition";

const setup: SetupConfig = {
	numPlayers: 2,
	extraMages: 0,
	battleCount: 1,
	tier: 1,
	marketResets: 1,
	cardRerolls: 1,
	removeExcess: true,
	xaxosOutcast: false,
	friendsFoes: false,
	stepByStep: false,
};
const market = marketTemplates.get("balanced")?.config ?? [];
const allOwned = new Set<Expansion>(ALL_EXPANSIONS);
const noBans = new Set<string>();
const allBanned = new Set(ALL_CARDS.map((card) => card.id));

const renderExpedition = () => {
	const hook = renderHook(({ banned }) => useExpedition(allOwned, banned), {
		initialProps: { banned: noBans },
	});
	act(() => hook.result.current.generate(setup, market));
	return hook;
};
const battleOf = (hook: ReturnType<typeof renderExpedition>) =>
	at(hook.result.current.expedition?.battles ?? [], 0);

describe("useExpedition", () => {
	test("generate : un affrontement, un marché complet, sans avertissement", () => {
		const hook = renderExpedition();
		expect(hook.result.current.expedition?.battles.length).toBe(1);
		expect(battleOf(hook).supply.length).toBe(9);
		expect(hook.result.current.warnings).toEqual([]);
	});

	test("resetMarket décompte et s'arrête à 0", () => {
		const hook = renderExpedition();
		act(() => hook.result.current.resetMarket(0));
		expect(battleOf(hook).remainingResets).toBe(0);
		const supply = battleOf(hook).supply;
		act(() => hook.result.current.resetMarket(0));
		expect(battleOf(hook).remainingResets).toBe(0);
		expect(battleOf(hook).supply).toBe(supply);
	});

	test("resetMarket signale un marché qui ne se remplit plus", () => {
		const hook = renderExpedition();
		hook.rerender({ banned: allBanned });
		act(() => hook.result.current.resetMarket(0));
		expect(battleOf(hook).supply.length).toBeLessThan(9);
		expect(
			hook.result.current.warnings.some((w) =>
				w.startsWith("Marché incomplet"),
			),
		).toBe(true);
	});

	test("rerollCard décompte, sauf quand aucune carte ne peut remplacer", () => {
		const hook = renderExpedition();
		const first = at(battleOf(hook).supply, 0);

		hook.rerender({ banned: allBanned });
		act(() => hook.result.current.rerollCard(0, first.position, true));
		expect(battleOf(hook).remainingRerolls).toBe(1);
		expect(at(battleOf(hook).supply, 0).id).toBe(first.id);

		hook.rerender({ banned: noBans });
		act(() => hook.result.current.rerollCard(0, first.position, true));
		expect(battleOf(hook).remainingRerolls).toBe(0);
		expect(battleOf(hook).supply.map((c) => c.id)).not.toContain(first.id);
		expect(battleOf(hook).supply.length).toBe(9);
	});

	test("rerollCard sans remplacement ajoute une carte", () => {
		const hook = renderExpedition();
		act(() =>
			hook.result.current.rerollCard(
				0,
				at(battleOf(hook).supply, 0).position,
				false,
			),
		);
		expect(battleOf(hook).supply.length).toBe(10);
	});

	test("removeCard retire la carte et renumérote", () => {
		const hook = renderExpedition();
		act(() => hook.result.current.removeCard(0, 1));
		expect(battleOf(hook).supply.map((c) => c.position)).toEqual([
			1, 2, 3, 4, 5, 6, 7, 8,
		]);
	});

	test("retrait annulé : la carte revient à sa place", () => {
		const hook = renderExpedition();
		const before = battleOf(hook).supply.map((c) => c.id);
		act(() => hook.result.current.removeCard(0, 1));
		expect(hook.result.current.undoable?.label).toBe("Carte retirée.");
		act(() => hook.result.current.undoLast());
		expect(battleOf(hook).supply.map((c) => c.id)).toEqual(before);
		expect(hook.result.current.undoable).toBeNull();
	});

	test("relance annulée : carte et compteur rétablis", () => {
		const hook = renderExpedition();
		const before = battleOf(hook).supply.map((c) => c.id);
		act(() =>
			hook.result.current.rerollCard(
				0,
				at(battleOf(hook).supply, 0).position,
				true,
			),
		);
		expect(battleOf(hook).remainingRerolls).toBe(0);
		act(() => hook.result.current.undoLast());
		expect(battleOf(hook).supply.map((c) => c.id)).toEqual(before);
		expect(battleOf(hook).remainingRerolls).toBe(1);
	});

	test("rien à annuler après une relance impossible ou un nouveau tirage", () => {
		const hook = renderExpedition();
		hook.rerender({ banned: allBanned });
		act(() =>
			hook.result.current.rerollCard(
				0,
				at(battleOf(hook).supply, 0).position,
				true,
			),
		);
		expect(hook.result.current.undoable).toBeNull();
		hook.rerender({ banned: noBans });
		act(() => hook.result.current.removeCard(0, 1));
		act(() => hook.result.current.generate(setup, market));
		expect(hook.result.current.undoable).toBeNull();
	});

	test("rerollFriendFoe change l'ennemi, garde l'ami, et s'annule", () => {
		const hook = renderHook(() => useExpedition(allOwned, noBans));
		act(() =>
			hook.result.current.generate({ ...setup, friendsFoes: true }, market),
		);
		const { friend, foe } = battleOf(hook);
		act(() => hook.result.current.rerollFriendFoe(0, "foe"));
		expect(hook.result.current.undoable?.label).toBe("Ennemi relancé.");
		expect(battleOf(hook).friend?.id).toBe(friend?.id ?? "");
		expect(battleOf(hook).foe?.id).not.toBe(foe?.id ?? "");
		expect(battleOf(hook).foe?.kind).toBe("foe");
		act(() => hook.result.current.undoLast());
		expect(battleOf(hook).foe?.id).toBe(foe?.id ?? "");
	});

	test("rerollFriendFoe sans ami tiré (réglage coupé) : rien ne change", () => {
		const hook = renderExpedition();
		act(() => hook.result.current.rerollFriendFoe(0, "friend"));
		expect(battleOf(hook).friend).toBeUndefined();
		expect(hook.result.current.undoable).toBeNull();
	});

	test("dismissWarnings et clear", () => {
		const hook = renderHook(() => useExpedition(new Set(), noBans));
		act(() => hook.result.current.generate(setup, market));
		expect(hook.result.current.warnings.length).toBeGreaterThan(0);
		act(() => hook.result.current.dismissWarnings());
		expect(hook.result.current.warnings).toEqual([]);
		act(() => hook.result.current.clear());
		expect(hook.result.current.expedition).toBeNull();
	});
});

describe("useExpedition : équipe et pas à pas", () => {
	const renderWith = (patch: Partial<SetupConfig>) => {
		const hook = renderHook(() => useExpedition(allOwned, noBans));
		act(() => hook.result.current.generate({ ...setup, ...patch }, market));
		return hook;
	};

	test("toggleTeamMage : retient, refuse au-delà d'un mage par joueur, retire", () => {
		const hook = renderWith({ numPlayers: 1, extraMages: 2 });
		const [first, second] = battleOf(hook).mages;
		if (!first || !second) throw new Error("trois mages attendus");
		act(() => hook.result.current.toggleTeamMage(0, first.id));
		expect(battleOf(hook).team).toEqual([first.id]);
		act(() => hook.result.current.toggleTeamMage(0, second.id));
		expect(battleOf(hook).team).toEqual([first.id]);
		act(() => hook.result.current.toggleTeamMage(0, first.id));
		expect(battleOf(hook).team).toBeUndefined();
	});

	test("toggleTeamMage : un mage hors du tirage est ignoré", () => {
		const hook = renderWith({ numPlayers: 1, extraMages: 1 });
		act(() => hook.result.current.toggleTeamMage(0, "inconnu"));
		expect(battleOf(hook).team).toBeUndefined();
	});

	test("pas à pas : une victoire révèle la suite, une défaite non", () => {
		const hook = renderWith({ battleCount: 4, stepByStep: true });
		const revealed = () => hook.result.current.expedition?.revealedBattles;
		expect(revealed()).toBe(1);
		act(() => hook.result.current.setResult(0, "defeat"));
		expect(revealed()).toBe(1);
		act(() => hook.result.current.setResult(0, "victory"));
		expect(revealed()).toBe(2);
		act(() => hook.result.current.setResult(0, null));
		expect(revealed()).toBe(2);
	});

	test("revealNext : révèle sans attendre, jusqu'au dernier affrontement", () => {
		const hook = renderWith({ battleCount: 4, stepByStep: true });
		for (let i = 0; i < 5; i++) act(() => hook.result.current.revealNext());
		expect(hook.result.current.expedition?.revealedBattles).toBe(4);
	});

	test("sans pas à pas : tout est visible, revealNext ne change rien", () => {
		const hook = renderWith({ battleCount: 4 });
		act(() => hook.result.current.revealNext());
		act(() => hook.result.current.setResult(0, "victory"));
		expect(hook.result.current.expedition?.revealedBattles).toBeUndefined();
	});
});

describe("useExpedition : historique", () => {
	const entries = (hook: ReturnType<typeof renderExpedition>) =>
		hook.result.current.history.entries;
	const currentId = (hook: ReturnType<typeof renderExpedition>) =>
		hook.result.current.expedition?.id ?? "";

	test("un tirage entre dans l'historique avec les boîtes cochées", () => {
		const hook = renderExpedition();
		expect(entries(hook)).toHaveLength(1);
		const entry = at(entries(hook), 0);
		expect(entry.expedition.id).toBe(currentId(hook));
		expect(entry.expansions).toEqual(ALL_EXPANSIONS);
		expect(entry.limits).toEqual({ marketResets: 1, cardRerolls: 1 });
		expect(hook.result.current.history.currentId).toBe(currentId(hook));
	});

	test("setResult : issue enregistrée puis effacée, historique suivi", () => {
		const hook = renderExpedition();
		act(() => hook.result.current.setResult(0, "victory"));
		expect(battleOf(hook).result).toBe("victory");
		expect(at(at(entries(hook), 0).expedition.battles, 0).result).toBe(
			"victory",
		);
		act(() => hook.result.current.setResult(0, null));
		expect(battleOf(hook).result).toBeUndefined();
	});

	test("nouveau tirage : l'ancien reste, et se reprend tel quel", () => {
		const hook = renderExpedition();
		act(() => hook.result.current.setResult(0, "defeat"));
		const first = currentId(hook);
		act(() => hook.result.current.generate(setup, market));
		expect(entries(hook)).toHaveLength(2);
		act(() => hook.result.current.history.resume(first));
		expect(currentId(hook)).toBe(first);
		expect(battleOf(hook).result).toBe("defeat");
		expect(entries(hook)).toHaveLength(2);
	});

	test("rejouer : nouvelle entrée, issues effacées, relances rendues", () => {
		const hook = renderExpedition();
		const first = currentId(hook);
		act(() => hook.result.current.rerollCard(0, 1, true));
		act(() => hook.result.current.setResult(0, "defeat"));
		const supply = battleOf(hook).supply.map((card) => card.id);
		act(() => hook.result.current.history.replay(first));
		expect(currentId(hook)).not.toBe(first);
		expect(entries(hook)).toHaveLength(2);
		expect(battleOf(hook).result).toBeUndefined();
		expect(battleOf(hook).remainingRerolls).toBe(1);
		expect(battleOf(hook).supply.map((card) => card.id)).toEqual(supply);
	});

	test("supprimer l'expédition affichée la retire aussi de l'écran", () => {
		const hook = renderExpedition();
		const first = currentId(hook);
		act(() => hook.result.current.generate(setup, market));
		act(() => hook.result.current.history.remove(first));
		expect(entries(hook)).toHaveLength(1);
		expect(hook.result.current.expedition).not.toBeNull();
		act(() => hook.result.current.history.remove(currentId(hook)));
		expect(entries(hook)).toHaveLength(0);
		expect(hook.result.current.expedition).toBeNull();
	});

	test("clear : l'expédition quitte l'écran, pas l'historique", () => {
		const hook = renderExpedition();
		act(() => hook.result.current.clear());
		expect(entries(hook)).toHaveLength(1);
	});

	test("expédition enregistrée avant l'historique : reprise au chargement", () => {
		localStorage.setItem(
			STORAGE_KEYS.expedition,
			JSON.stringify(toStoredExpedition(makeExpedition({ id: "ancienne" }))),
		);
		const hook = renderHook(() => useExpedition(allOwned, noBans));
		expect(
			hook.result.current.history.entries.map((e) => e.expedition.id),
		).toEqual(["ancienne"]);
	});

	test("import : fusion, puis réponse du nombre d'ajouts", () => {
		const hook = renderExpedition();
		const entry = at(entries(hook), 0);
		let summary = { added: 0, updated: 0 };
		act(() => {
			summary = hook.result.current.history.importEntries([
				entry,
				{ ...entry, expedition: { ...entry.expedition, id: "autre" } },
			]);
		});
		expect(summary).toEqual({ added: 1, updated: 0 });
		expect(entries(hook)).toHaveLength(2);
	});
});
