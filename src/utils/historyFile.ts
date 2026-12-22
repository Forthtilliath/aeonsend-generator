import { formatFileTimestamp } from "@forthtilliath/ts-kit";
import {
	HISTORY_FILE_FORMAT,
	HISTORY_FILE_VERSION,
	type HistoryEntry,
	historyFileSchema,
	type StoredHistory,
} from "../schemas/history";
import type { Preferences } from "../schemas/preferences";

/**
 * Taille maximale d'un fichier importé, vérifiée avant de le lire. Un export
 * plein (100 expéditions au plus gros, JSON indenté) reste en dessous.
 */
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

/** Contenu du fichier de sauvegarde (JSON indenté, lisible) : réglages et historique. */
export const buildHistoryFile = (
	history: StoredHistory,
	preferences: Preferences,
	now: Date,
): string =>
	JSON.stringify(
		{
			format: HISTORY_FILE_FORMAT,
			version: HISTORY_FILE_VERSION,
			exportedAt: now.toISOString(),
			preferences,
			entries: history.entries,
		},
		null,
		2,
	);

export const historyFileName = (date: Date): string =>
	`aeons-end-sauvegarde-${formatFileTimestamp(date)}.json`;

export type HistoryImport =
	| { ok: true; entries: HistoryEntry[]; preferences?: Preferences }
	| { ok: false; error: string };

const LABELS: Record<string, string> = {
	battles: "affrontement",
	supply: "carte du marché",
	mages: "mage",
};

const PREFERENCE_LABELS: Record<string, string> = {
	setup: "options de tirage",
	ownedExpansions: "boîtes possédées",
	cardBans: "cartes bannies",
	includePromos: "cartes promo",
	selectedMarket: "marché choisi",
	customMarket: "marché personnalisé",
	userMarketPresets: "marchés enregistrés",
};

/** Où se trouve l'anomalie, en clair : « expédition 3, affrontement 1 ». */
const describePath = (path: readonly PropertyKey[]): string => {
	const parts: string[] = [];
	const [first, second] = path;
	if (first === "preferences" && typeof second === "string") {
		parts.push(`réglages (${PREFERENCE_LABELS[second] ?? second})`);
	}
	path.forEach((key, i) => {
		const next = path[i + 1];
		if (typeof next !== "number") return;
		if (key === "entries") parts.push(`expédition ${next + 1}`);
		else if (typeof key === "string" && LABELS[key]) {
			parts.push(`${LABELS[key]} ${next + 1}`);
		}
	});
	return parts.join(", ");
};

/**
 * Message affichable pour la première anomalie : celui de nos contrôles
 * (« Carte inconnue(e) »…) ou, à défaut, le champ en cause.
 */
const describeIssue = (issue: {
	code: string;
	path: readonly PropertyKey[];
	message: string;
}): string => {
	const where = describePath(issue.path);
	const field = issue.path.filter((key) => typeof key === "string").at(-1);
	const what =
		issue.code === "custom"
			? issue.message
			: `valeur invalide${field ? ` (${String(field)})` : ""}`;
	const text = where ? `${where} : ${what}` : what;
	return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Lit le texte d'un fichier d'historique ; rien n'est appliqué ici. */
export const parseHistoryFile = (text: string): HistoryImport => {
	let json: unknown;
	try {
		json = JSON.parse(text);
	} catch {
		return { ok: false, error: "Ce fichier n'est pas un JSON valide." };
	}
	const parsed = historyFileSchema.safeParse(json);
	if (parsed.success) {
		const { entries, preferences } = parsed.data;
		return { ok: true, entries, ...(preferences && { preferences }) };
	}
	const [issue] = parsed.error.issues;
	const isOurs =
		typeof json === "object" &&
		json !== null &&
		"format" in json &&
		json.format === HISTORY_FILE_FORMAT;
	if (!isOurs || !issue) {
		return {
			ok: false,
			error: "Ce fichier n'est pas une sauvegarde exportée par l'application.",
		};
	}
	return {
		ok: false,
		error: `Fichier refusé, rien n'a été importé. ${describeIssue(issue)}.`,
	};
};

/** Vérifie la taille avant de lire le fichier, puis son contenu. */
export const readHistoryFile = async (file: File): Promise<HistoryImport> => {
	if (file.size > MAX_IMPORT_BYTES) {
		return {
			ok: false,
			error: "Fichier trop volumineux pour une sauvegarde (5 Mo au plus).",
		};
	}
	return parseHistoryFile(await file.text());
};
