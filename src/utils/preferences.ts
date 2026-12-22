import {
	PREFERENCE_KEYS,
	PREFERENCE_SCHEMAS,
	type Preferences,
} from "../schemas/preferences";
import { STORAGE_KEYS } from "./storageKeys";

const readStored = (key: string): unknown => {
	try {
		const raw = window.localStorage.getItem(key);
		return raw === null ? undefined : JSON.parse(raw);
	} catch {
		return undefined;
	}
};

/**
 * Réglages enregistrés sur l'appareil, pour l'export : seuls ceux que le joueur
 * a modifiés (présents) et valides sont repris.
 */
export const readPreferences = (): Preferences => {
	const preferences: Record<string, unknown> = {};
	for (const key of PREFERENCE_KEYS) {
		const stored = readStored(STORAGE_KEYS[key]);
		if (stored === undefined) continue;
		const parsed = PREFERENCE_SCHEMAS[key].safeParse(stored);
		if (parsed.success) preferences[key] = parsed.data;
	}
	return preferences as Preferences;
};

export const hasPreferences = (preferences: Preferences | undefined): boolean =>
	preferences !== undefined &&
	PREFERENCE_KEYS.some((key) => preferences[key] !== undefined);

/**
 * Applique des réglages déjà validés (fichier importé). L'événement `storage`
 * prévient les composants qui lisent ces clés (usePersistentState), qui les
 * revalident à leur tour. Si l'appareil refuse une écriture, les réglages déjà
 * écrits sont remis comme avant (tout ou rien) et la fonction renvoie false.
 */
export const applyPreferences = (
	preferences: Preferences,
	storage: Pick<
		Storage,
		"getItem" | "setItem" | "removeItem"
	> = window.localStorage,
): boolean => {
	const keys = PREFERENCE_KEYS.filter((key) => preferences[key] !== undefined);
	const previous = new Map<string, string | null>();
	let ok = true;
	try {
		for (const key of keys) {
			const storageKey = STORAGE_KEYS[key];
			previous.set(storageKey, storage.getItem(storageKey));
			storage.setItem(storageKey, JSON.stringify(preferences[key]));
		}
	} catch {
		ok = false;
		for (const [storageKey, raw] of previous) {
			try {
				if (raw === null) storage.removeItem(storageKey);
				else storage.setItem(storageKey, raw);
			} catch {
				// Rien de plus à tenter : la valeur d'avant tenait déjà la place.
			}
		}
	}
	for (const key of keys) {
		window.dispatchEvent(
			new StorageEvent("storage", { key: STORAGE_KEYS[key] }),
		);
	}
	return ok;
};
