import { describe, expect, test } from "bun:test";
import { DEFAULT_SETUP } from "../data/campaign";
import {
	HISTORY_FILE_FORMAT,
	HISTORY_FILE_VERSION,
	HISTORY_VERSION,
	type StoredHistory,
} from "../schemas/history";
import type { Preferences } from "../schemas/preferences";
import { at } from "../testing/at";
import { biggestHistory, makeHistoryEntry } from "../testing/history";
import {
	buildHistoryFile,
	historyFileName,
	MAX_IMPORT_BYTES,
	parseHistoryFile,
	readHistoryFile,
} from "./historyFile";

const history: StoredHistory = {
	version: HISTORY_VERSION,
	entries: [makeHistoryEntry("a"), makeHistoryEntry("b")],
};
const now = new Date(2026, 11, 22, 9, 5);

const errorOf = (text: string): string => {
	const result = parseHistoryFile(text);
	if (result.ok) throw new Error("fichier accepté à tort");
	return result.error;
};

describe("export puis import", () => {
	test("un export se réimporte à l'identique", () => {
		const result = parseHistoryFile(buildHistoryFile(history, {}, now));
		expect(result).toEqual({
			ok: true,
			entries: history.entries,
			preferences: {},
		});
	});

	test("nom de fichier horodaté", () => {
		expect(historyFileName(now)).toBe(
			"aeons-end-sauvegarde-20261222-0905.json",
		);
	});

	test("un export plein reste sous la limite d'import", () => {
		const text = buildHistoryFile(biggestHistory(), {}, now);
		expect(new Blob([text]).size).toBeLessThan(MAX_IMPORT_BYTES);
		expect(parseHistoryFile(text).ok).toBe(true);
	});
});

describe("réglages joints", () => {
	const preferences: Preferences = {
		setup: { ...DEFAULT_SETUP, numPlayers: 3 },
		ownedExpansions: ["Aeon's End", "Les Profondeurs"],
		cardBans: { banned: ["AE01"] },
		includePromos: true,
		selectedMarket: "custom",
		userMarketPresets: [],
	};

	test("les réglages font l'aller-retour avec l'historique", () => {
		const result = parseHistoryFile(
			buildHistoryFile(history, preferences, now),
		);
		expect(result).toEqual({ ok: true, entries: history.entries, preferences });
	});

	test("un fichier de version 1 (historique seul) reste importable", () => {
		const file = {
			format: HISTORY_FILE_FORMAT,
			version: 1,
			entries: history.entries,
		};
		expect(parseHistoryFile(JSON.stringify(file))).toEqual({
			ok: true,
			entries: history.entries,
		});
	});

	const withPreferences = (value: unknown): string =>
		JSON.stringify({
			format: HISTORY_FILE_FORMAT,
			version: HISTORY_FILE_VERSION,
			preferences: value,
			entries: [],
		});

	test("carte bannie inconnue : fichier refusé, réglage nommé", () => {
		expect(errorOf(withPreferences({ cardBans: { banned: ["ZZ99"] } }))).toBe(
			"Fichier refusé, rien n'a été importé. Réglages (cartes bannies) : valeur invalide (banned).",
		);
	});

	test("valeur hors bornes refusée", () => {
		expect(
			errorOf(withPreferences({ setup: { ...DEFAULT_SETUP, numPlayers: 9 } })),
		).toContain("Réglages (options de tirage) : valeur invalide (numPlayers)");
	});

	test("carte bannie en double refusée", () => {
		expect(
			errorOf(withPreferences({ cardBans: { banned: ["AE01", "AE01"] } })),
		).toContain("Carte bannie en double");
	});

	test("clé inconnue supprimée", () => {
		const result = parseHistoryFile(
			withPreferences({ includePromos: false, theme: "dark" }),
		);
		expect(result).toEqual({
			ok: true,
			entries: [],
			preferences: { includePromos: false },
		});
	});
});

describe("fichiers refusés", () => {
	test("JSON illisible", () => {
		expect(errorOf("{ pas du json")).toBe(
			"Ce fichier n'est pas un JSON valide.",
		);
	});

	test("autre JSON que notre sauvegarde", () => {
		expect(errorOf(JSON.stringify({ entries: [] }))).toContain(
			"n'est pas une sauvegarde exportée",
		);
		expect(errorOf("null")).toContain("n'est pas une sauvegarde exportée");
	});

	test("anomalie située : expédition et affrontement en cause", () => {
		const entry = makeHistoryEntry("b");
		const battle = at(entry.expedition.battles, 0);
		const file = {
			format: HISTORY_FILE_FORMAT,
			version: HISTORY_VERSION,
			entries: [
				makeHistoryEntry("a"),
				{
					...entry,
					expedition: {
						...entry.expedition,
						battles: [{ ...battle, nemesis: "inconnue" }],
					},
				},
			],
		};
		expect(errorOf(JSON.stringify(file))).toBe(
			"Fichier refusé, rien n'a été importé. Expédition 2, affrontement 1 : Némésis inconnu(e).",
		);
	});

	test("anomalie de type : le champ est nommé", () => {
		const file = {
			format: HISTORY_FILE_FORMAT,
			version: HISTORY_VERSION,
			entries: [{ ...makeHistoryEntry("a"), createdAt: "hier" }],
		};
		expect(errorOf(JSON.stringify(file))).toBe(
			"Fichier refusé, rien n'a été importé. Expédition 1 : valeur invalide (createdAt).",
		);
	});
});

describe("readHistoryFile", () => {
	test("lit un fichier valide", async () => {
		const file = new File([buildHistoryFile(history, {}, now)], "h.json");
		expect((await readHistoryFile(file)).ok).toBe(true);
	});

	test("fichier trop gros refusé avant lecture", async () => {
		const file = new File(["x"], "h.json");
		Object.defineProperty(file, "size", { value: MAX_IMPORT_BYTES + 1 });
		file.text = () => {
			throw new Error("ne doit pas être lu");
		};
		const result = await readHistoryFile(file);
		expect(result.ok).toBe(false);
	});
});
