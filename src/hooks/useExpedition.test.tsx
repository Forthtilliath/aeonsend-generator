import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { ALL_EXPANSIONS } from "../data/expansions";
import { marketTemplates } from "../data/marketTemplates";
import { at } from "../testing/at";
import type { Expansion, SetupConfig } from "../types";
import { ALL_CARDS } from "../utils/cardBans";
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
