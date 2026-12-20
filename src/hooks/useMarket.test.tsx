import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { defaultCustomMarket, marketTemplates } from "../data/marketTemplates";
import { at } from "../testing/at";
import { useMarket } from "./useMarket";

const render = () => renderHook(() => useMarket());

describe("useMarket", () => {
	test("par défaut : le modèle Équilibré, nommé par son seul titre", () => {
		const { result } = render();
		const balanced = marketTemplates.get("balanced");
		if (!balanced) throw new Error("modèle Équilibré introuvable");
		expect(result.current.selectedMarket).toBe("balanced");
		expect(result.current.marketConfig).toEqual(balanced.config);
		expect(result.current.selectedMarketName).toBe(
			balanced.name.split(":")[0]?.trim() ?? "",
		);
	});

	test("un identifiant enregistré inconnu retombe sur le modèle par défaut", () => {
		localStorage.setItem("selectedMarket", JSON.stringify("preset-supprime"));
		const { result } = render();
		expect(result.current.selectedMarket).toBe("balanced");
	});

	test("copier un modèle vers Personnalisable le sélectionne", () => {
		const { result } = render();
		act(() => result.current.copyToCustom("balanced"));
		expect(result.current.selectedMarket).toBe("custom");
		expect(result.current.selectedMarketName).toBe("Personnalisable");
		expect(result.current.customMarket).toEqual(
			marketTemplates.get("balanced")?.config ?? defaultCustomMarket,
		);
	});

	test("preset : nom nettoyé et limité à 40 caractères, nom vide refusé", () => {
		const { result } = render();
		act(() => result.current.savePreset("   "));
		expect(result.current.userPresets).toEqual([]);
		act(() => result.current.savePreset(`  ${"x".repeat(60)}  `));
		const preset = at(result.current.userPresets, 0);
		expect(preset.name).toBe("x".repeat(40));
		expect(preset.config).toEqual(defaultCustomMarket);
	});

	test("un preset garde son nom entier, « : » compris", () => {
		const { result } = render();
		act(() => result.current.savePreset("Rapide : sorts"));
		const preset = at(result.current.userPresets, 0);
		act(() => result.current.setSelectedMarket(preset.id));
		expect(result.current.selectedMarketName).toBe("Rapide : sorts");
	});

	test("supprimer le preset choisi bascule sur Personnalisable", () => {
		const { result } = render();
		act(() => result.current.savePreset("Mon marché"));
		const preset = at(result.current.userPresets, 0);
		act(() => result.current.setSelectedMarket(preset.id));
		act(() => result.current.deletePreset(preset.id));
		expect(result.current.userPresets).toEqual([]);
		expect(result.current.selectedMarket).toBe("custom");
	});

	test("le choix est conservé d'une visite à l'autre", () => {
		const first = render();
		act(() => first.result.current.setSelectedMarket("custom"));
		first.unmount();
		expect(render().result.current.selectedMarket).toBe("custom");
	});
});
