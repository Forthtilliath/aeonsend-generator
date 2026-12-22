import { describe, expect, test } from "bun:test";
import { DEFAULT_SETUP } from "../data/campaign";
import {
	applyPreferences,
	hasPreferences,
	readPreferences,
} from "./preferences";
import { STORAGE_KEYS } from "./storageKeys";

describe("readPreferences", () => {
	test("rien de réglé : aucun réglage exporté", () => {
		expect(readPreferences()).toEqual({});
	});

	test("reprend les réglages présents et valides, écarte les autres", () => {
		localStorage.setItem(STORAGE_KEYS.includePromos, "true");
		localStorage.setItem(STORAGE_KEYS.cardBans, '{"banned":["AE01"]}');
		localStorage.setItem(STORAGE_KEYS.setup, '{"numPlayers":99}');
		localStorage.setItem(STORAGE_KEYS.selectedMarket, "{pas du json");
		expect(readPreferences()).toEqual({
			includePromos: true,
			cardBans: { banned: ["AE01"] },
		});
	});
});

describe("hasPreferences", () => {
	test("vide ou absent : non", () => {
		expect(hasPreferences(undefined)).toBe(false);
		expect(hasPreferences({})).toBe(false);
		expect(hasPreferences({ includePromos: false })).toBe(true);
	});
});

describe("applyPreferences", () => {
	test("écrit chaque réglage et prévient les composants", () => {
		const events: (string | null)[] = [];
		const listener = (event: StorageEvent) => events.push(event.key);
		window.addEventListener("storage", listener);
		const ok = applyPreferences({
			setup: DEFAULT_SETUP,
			includePromos: true,
		});
		window.removeEventListener("storage", listener);
		expect(ok).toBe(true);
		expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.setup) ?? "")).toEqual(
			DEFAULT_SETUP,
		);
		expect(localStorage.getItem(STORAGE_KEYS.includePromos)).toBe("true");
		expect(events).toEqual([STORAGE_KEYS.setup, STORAGE_KEYS.includePromos]);
	});

	test("écriture refusée : tout est remis comme avant", () => {
		localStorage.setItem(STORAGE_KEYS.includePromos, "false");
		const failing = {
			getItem: (key: string) => localStorage.getItem(key),
			removeItem: (key: string) => localStorage.removeItem(key),
			setItem: (key: string, value: string) => {
				if (key === STORAGE_KEYS.cardBans) throw new Error("quota");
				localStorage.setItem(key, value);
			},
		};
		const ok = applyPreferences(
			{
				setup: DEFAULT_SETUP,
				cardBans: { banned: [] },
				includePromos: true,
			},
			failing,
		);
		expect(ok).toBe(false);
		expect(localStorage.getItem(STORAGE_KEYS.setup)).toBeNull();
		expect(localStorage.getItem(STORAGE_KEYS.cardBans)).toBeNull();
		expect(localStorage.getItem(STORAGE_KEYS.includePromos)).toBe("false");
	});
});
