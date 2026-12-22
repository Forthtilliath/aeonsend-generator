import { usePersistentState } from "@forthtilliath/react-kit/usePersistentState";
import { randomId } from "@forthtilliath/ts-kit";
import { useEffect } from "react";
import type { StoredExpedition } from "../schemas/expedition";
import { type HistoryEntry, storedHistorySchema } from "../schemas/history";
import type { Expansion } from "../types";
import {
	addEntry,
	EMPTY_HISTORY,
	mergeHistory,
	recordExpedition,
	removeEntry,
	replayEntry,
} from "../utils/history";
import { STORAGE_KEYS } from "../utils/storageKeys";

/**
 * Historique des expéditions, enregistré sur l'appareil. L'expédition affichée
 * y entre dès son tirage et le suit à chaque changement.
 */
export const useExpeditionHistory = (
	current: StoredExpedition | null,
	show: (expedition: StoredExpedition | null) => void,
	ownedExpansions: ReadonlySet<Expansion>,
) => {
	const { value: history, setValue: setHistory } = usePersistentState(
		STORAGE_KEYS.history,
		EMPTY_HISTORY,
		{ schema: storedHistorySchema },
	);

	// Rien n'est écrit quand rien ne change (relecture au chargement de la
	// page) ; reprend aussi une expédition affichée avant l'historique.
	useEffect(() => {
		if (!current) return;
		const next = recordExpedition(
			history,
			current,
			ownedExpansions,
			Date.now(),
		);
		if (next !== history) setHistory(next);
	}, [current, history, ownedExpansions, setHistory]);

	const find = (id: string): HistoryEntry | undefined =>
		history.entries.find((entry) => entry.expedition.id === id);

	return {
		entries: history.entries,
		/** Id de l'expédition affichée, pour la repérer dans la liste. */
		currentId: current?.id ?? null,
		/** Affiche de nouveau une expédition passée, là où elle en était. */
		resume: (id: string): void => {
			const entry = find(id);
			if (entry) show(entry.expedition);
		},
		/** Nouvelle partie de la même expédition, ajoutée à l'historique. */
		replay: (id: string): void => {
			const entry = find(id);
			if (!entry) return;
			const copy = replayEntry(entry, randomId(), Date.now());
			setHistory((prev) => addEntry(prev, copy));
			show(copy.expedition);
		},
		/** Supprime une expédition ; affichée, elle disparaît aussi de l'écran. */
		remove: (id: string): void => {
			if (current?.id === id) show(null);
			setHistory((prev) => removeEntry(prev, id));
		},
		/** Ajoute des expéditions importées (déjà validées). */
		importEntries: (entries: HistoryEntry[]) => {
			const result = mergeHistory(history, entries);
			setHistory(result.history);
			return { added: result.added, updated: result.updated };
		},
		/** Historique complet, pour l'export. */
		history,
	};
};
