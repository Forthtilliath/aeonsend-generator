import { describe, expect, test } from "bun:test";
import {
	HISTORY_FILE_FORMAT,
	HISTORY_VERSION,
	type StoredHistory,
} from "../schemas/history";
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
		const result = parseHistoryFile(buildHistoryFile(history, now));
		expect(result).toEqual({ ok: true, entries: history.entries });
	});

	test("nom de fichier horodaté", () => {
		expect(historyFileName(now)).toBe(
			"aeons-end-historique-20261222-0905.json",
		);
	});

	test("un export plein reste sous la limite d'import", () => {
		const text = buildHistoryFile(biggestHistory(), now);
		expect(new Blob([text]).size).toBeLessThan(MAX_IMPORT_BYTES);
		expect(parseHistoryFile(text).ok).toBe(true);
	});
});

describe("fichiers refusés", () => {
	test("JSON illisible", () => {
		expect(errorOf("{ pas du json")).toBe(
			"Ce fichier n'est pas un JSON valide.",
		);
	});

	test("autre JSON que notre historique", () => {
		expect(errorOf(JSON.stringify({ entries: [] }))).toContain(
			"n'est pas un historique exporté",
		);
		expect(errorOf("null")).toContain("n'est pas un historique exporté");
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
		const file = new File([buildHistoryFile(history, now)], "h.json");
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
