import { describe, expect, test } from "bun:test";
import type { Expansion } from "../types";
import {
	ensureStandalone,
	isLastStandalone,
	isMinimalSelection,
	keepOneStandalone,
	toggleOwnedExpansion,
} from "./ownedExpansions";

describe("ownedExpansions", () => {
	test("ensureStandalone ajoute Aeon's End seulement sans boîte autonome", () => {
		expect(ensureStandalone([])).toEqual(["Aeon's End"]);
		expect(ensureStandalone(["Le Vide"])).toEqual(["Aeon's End", "Le Vide"]);
		const owned: Expansion[] = ["Les Parias", "Le Vide"];
		expect(ensureStandalone(owned)).toBe(owned);
	});

	test("isLastStandalone : seule boîte autonome cochée", () => {
		expect(isLastStandalone(["Legacy", "Le Vide"], "Legacy")).toBe(true);
		expect(isLastStandalone(["Legacy", "Les Parias"], "Legacy")).toBe(false);
		expect(isLastStandalone(["Legacy", "Le Vide"], "Le Vide")).toBe(false);
		expect(isLastStandalone(["Le Vide"], "Legacy")).toBe(false);
	});

	test("toggleOwnedExpansion refuse de décocher la dernière boîte autonome", () => {
		const owned: Expansion[] = ["Aeon's End", "Le Vide"];
		expect(toggleOwnedExpansion(owned, "Aeon's End")).toBe(owned);
		expect(toggleOwnedExpansion(owned, "Le Vide")).toEqual(["Aeon's End"]);
		expect(toggleOwnedExpansion(owned, "Legacy")).toEqual([
			"Aeon's End",
			"Le Vide",
			"Legacy",
		]);
		expect(
			toggleOwnedExpansion(["Aeon's End", "Legacy"], "Aeon's End"),
		).toEqual(["Legacy"]);
	});

	test("keepOneStandalone garde la première boîte autonome, dans l'ordre des vagues", () => {
		expect(keepOneStandalone(["Le Vide", "Les Parias", "Legacy"])).toEqual([
			"Legacy",
		]);
		expect(keepOneStandalone(["Le Vide"])).toEqual(["Aeon's End"]);
	});

	test("isMinimalSelection : une seule boîte, autonome", () => {
		expect(isMinimalSelection(new Set<Expansion>(["Legacy"]))).toBe(true);
		expect(isMinimalSelection(new Set<Expansion>(["Le Vide"]))).toBe(false);
		expect(isMinimalSelection(new Set<Expansion>(["Legacy", "Le Vide"]))).toBe(
			false,
		);
	});
});
