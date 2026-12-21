import { randomId, shuffle } from "@forthtilliath/ts-kit";
import { CAMPAIGN_LENGTH } from "../data/campaign";
import { allMages, allNemeses as nemeses } from "../data/catalog";
import type {
	Battle,
	Expansion,
	Expedition,
	Mage,
	MarketCondition,
	Nemesis,
	SetupConfig,
	Tier,
} from "../types";
import { isExpansionOwned, pickRandomItem, secureRandom } from "./helpers";
import { generateStory } from "./story";
import { generateSupply, getIncompleteMarketWarning } from "./supply";

export const ALL_TIERS: Tier[] = [1, 2, 3, 4];

/** Paliers joués : 1 → 4 en campagne, ou le seul palier choisi. */
export const getTiers = (setup: SetupConfig): Tier[] =>
	setup.battleCount === CAMPAIGN_LENGTH ? ALL_TIERS : [setup.tier];

/**
 * Tire une némésis du palier parmi les boîtes possédées. S'il n'y en a aucune,
 * pioche dans toutes les boîtes et le signale (`fallback`).
 */
export const pickNemesis = (
	tier: Tier,
	ownedExpansions: ReadonlySet<Expansion>,
): { nemesis: Nemesis; fallback: boolean } => {
	const pool = nemeses[tier];
	const owned = pool.filter((n) =>
		isExpansionOwned(n.expansion, ownedExpansions),
	);
	return owned.length > 0
		? { nemesis: pickRandomItem(owned), fallback: false }
		: { nemesis: pickRandomItem(pool), fallback: true };
};

/**
 * Tire `count` mages distincts (limité au nombre disponible) parmi les boîtes
 * possédées. S'il n'y en a aucun, pioche dans toutes les boîtes et le signale
 * (`fallback`).
 */
export const drawMages = (
	count: number,
	ownedExpansions: ReadonlySet<Expansion>,
): { mages: Mage[]; fallback: boolean } => {
	const owned = allMages.filter((m) =>
		isExpansionOwned(m.expansion, ownedExpansions),
	);
	const fallback = owned.length === 0;
	const pool = fallback ? allMages : owned;
	return {
		mages: shuffle(pool, secureRandom).slice(0, Math.max(0, count)),
		fallback,
	};
};

export const buildExpedition = (
	setup: SetupConfig,
	marketConfig: MarketCondition[],
	ownedExpansions: ReadonlySet<Expansion>,
	bannedCards: ReadonlySet<string> = new Set(),
): { expedition: Expedition; warnings: string[] } => {
	const warnings: string[] = [];
	const missingTiers: Tier[] = [];
	const wanted = setup.numPlayers + setup.extraMages;
	let magesFallback = false;

	const battles: Battle[] = getTiers(setup).map((tier, index) => {
		const { nemesis, fallback } = pickNemesis(tier, ownedExpansions);
		if (fallback) missingTiers.push(tier);
		const drawn = drawMages(wanted, ownedExpansions);
		if (drawn.fallback) magesFallback = true;
		return {
			number: index + 1,
			tier,
			nemesis,
			mages: drawn.mages,
			supply: generateSupply(marketConfig, {
				ownedExpansions,
				xaxosOutcast: setup.xaxosOutcast,
				bannedCards,
			}),
			remainingResets: setup.marketResets,
			remainingRerolls: setup.cardRerolls,
		};
	});

	if (missingTiers.length > 0) {
		warnings.push(
			`Aucune némésis de palier ${missingTiers.join(", ")} dans les boîtes sélectionnées : une némésis d'une autre boîte a été utilisée.`,
		);
	}

	if (magesFallback) {
		warnings.push(
			"Aucun mage dans les boîtes sélectionnées : les mages ont été tirés parmi toutes les boîtes.",
		);
	}

	// Même vivier pour chaque affrontement : le premier suffit à détecter le manque.
	const drawn = battles[0]?.mages.length ?? 0;
	if (drawn < wanted) {
		warnings.push(
			`Seulement ${drawn} mages disponibles (${wanted} demandés par affrontement).`,
		);
	}

	const marketWarning = getIncompleteMarketWarning(
		battles.map((battle) => battle.supply.length),
		marketConfig.length,
	);
	if (marketWarning) warnings.push(marketWarning);

	return {
		expedition: {
			id: randomId(),
			battles,
			marketConfig: [...marketConfig],
			xaxosOutcast: setup.xaxosOutcast,
			numPlayers: setup.numPlayers,
			story: generateStory(battles, setup.numPlayers),
		},
		warnings,
	};
};
