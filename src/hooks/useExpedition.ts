import { useState } from "react";
import type {
	Battle,
	Expansion,
	Expedition,
	MarketCondition,
	SetupConfig,
} from "../types";
import { buildExpedition } from "../utils/expedition";
import {
	generateSupply,
	getIncompleteMarketWarning,
	removeSupplyCard,
	rerollSupplyCard,
} from "../utils/supply";

/** Campagne tirée et actions sur les marchés de chaque affrontement. */
export const useExpedition = (
	ownedExpansions: ReadonlySet<Expansion>,
	bannedCards: ReadonlySet<string>,
) => {
	const [expedition, setExpedition] = useState<Expedition | null>(null);
	const [warnings, setWarnings] = useState<string[]>([]);

	const updateBattle = (
		index: number,
		update: (battle: Battle, expedition: Expedition) => Battle | null,
	): void => {
		setExpedition((prev) => {
			const battle = prev?.battles[index];
			if (!prev || !battle) return prev;
			const next = update(battle, prev);
			if (!next) return prev;
			const battles = prev.battles.map((b, i) => (i === index ? next : b));
			return { ...prev, battles };
		});
	};

	const generate = (setup: SetupConfig, marketConfig: MarketCondition[]) => {
		const result = buildExpedition(
			setup,
			marketConfig,
			ownedExpansions,
			bannedCards,
		);
		setExpedition(result.expedition);
		setWarnings(result.warnings);
	};

	const resetMarket = (index: number) => {
		const battle = expedition?.battles[index];
		if (!expedition || !battle || battle.remainingResets <= 0) return;
		// Tiré hors de la mise à jour d'état, qui doit rester pure.
		const supply = generateSupply(expedition.marketConfig, {
			ownedExpansions,
			xaxosOutcast: expedition.xaxosOutcast,
			bannedCards,
		});
		updateBattle(index, (current) =>
			current.remainingResets > 0
				? { ...current, supply, remainingResets: current.remainingResets - 1 }
				: null,
		);
		const warning = getIncompleteMarketWarning(
			[supply.length],
			expedition.marketConfig.length,
		);
		if (warning) {
			setWarnings((prev) =>
				prev.includes(warning) ? prev : [...prev, warning],
			);
		}
	};

	const rerollCard = (index: number, position: number, replace: boolean) =>
		updateBattle(index, (battle, { xaxosOutcast }) => {
			if (battle.remainingRerolls <= 0) return null;
			const supply = rerollSupplyCard(battle.supply, position, replace, {
				ownedExpansions,
				xaxosOutcast,
				bannedCards,
			});
			return supply
				? { ...battle, supply, remainingRerolls: battle.remainingRerolls - 1 }
				: null;
		});

	const removeCard = (index: number, position: number) =>
		updateBattle(index, (battle) => ({
			...battle,
			supply: removeSupplyCard(battle.supply, position),
		}));

	return {
		expedition,
		warnings,
		dismissWarnings: () => setWarnings([]),
		/** Efface l'expédition (boîtes ou cartes bannies changées entre-temps). */
		clear: () => {
			setExpedition(null);
			setWarnings([]);
		},
		generate,
		resetMarket,
		rerollCard,
		removeCard,
	};
};
