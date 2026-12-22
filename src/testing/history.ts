/** Entrées d'historique fixes pour les tests. */
import { MAX_BATTLES } from "../data/campaign";
import { allCards } from "../data/catalog";
import { toStoredExpedition } from "../schemas/expedition";
import {
	HISTORY_LIMIT,
	HISTORY_VERSION,
	type HistoryEntry,
	type StoredHistory,
} from "../schemas/history";
import { makeBattle, makeExpedition, toSupplyCard } from "./fixtures";

export const makeHistoryEntry = (
	id: string,
	overrides: Partial<HistoryEntry> = {},
): HistoryEntry => ({
	createdAt: 1_766_400_000_000,
	updatedAt: 1_766_400_000_000,
	expansions: ["Aeon's End"],
	limits: { marketResets: 1, cardRerolls: 2 },
	expedition: toStoredExpedition(makeExpedition({ id })),
	...overrides,
});

/**
 * Historique plein, au plus gros : 5 affrontements, marchés de 12 cartes,
 * textes d'histoire bien plus longs que les vrais.
 */
export const biggestHistory = (): StoredHistory => {
	const supply = allCards.spells
		.slice(0, 12)
		.map((card, i) => toSupplyCard(card, "spell", i + 1));
	const longText = "x".repeat(600);
	return {
		version: HISTORY_VERSION,
		entries: Array.from({ length: HISTORY_LIMIT }, (_, i) =>
			makeHistoryEntry(`e${i}`, {
				createdAt: 1_766_400_000_000 - i,
				expedition: toStoredExpedition(
					makeExpedition({
						id: `e${String(i).padStart(15, "0")}`,
						battles: Array.from({ length: MAX_BATTLES }, (_, n) =>
							makeBattle({ number: n + 1, supply, result: "victory" }),
						),
						story: {
							intro: longText,
							transitions: Array.from(
								{ length: MAX_BATTLES - 1 },
								() => longText,
							),
							epilogue: longText,
						},
					}),
				),
			}),
		),
	};
};
