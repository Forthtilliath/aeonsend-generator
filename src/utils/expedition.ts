import { randomId, shuffle } from "@forthtilliath/ts-kit";
import { CAMPAIGN_LENGTH, LONG_CAMPAIGN_LENGTH } from "../data/campaign";
import {
	allMages,
	fifthBattleNemeses,
	allNemeses as nemeses,
} from "../data/catalog";
import { allFoes, allFriends } from "../data/friendsFoes";
import type {
	Battle,
	Expansion,
	Expedition,
	FriendFoe,
	Mage,
	MarketCondition,
	Nemesis,
	SetupConfig,
	Tier,
} from "../types";
import {
	isExpansionOwned,
	pickRandomItem,
	type Random,
	secureRandom,
} from "./helpers";
import { generateStory } from "./story";
import { generateSupply, getIncompleteMarketWarning } from "./supply";

export const ALL_TIERS: Tier[] = [1, 2, 3, 4];

/**
 * Paliers joués : 1 → 4 en campagne (le 5e affrontement de la campagne longue
 * est tiré à part), ou le seul palier choisi.
 */
export const getTiers = (setup: SetupConfig): Tier[] =>
	setup.battleCount >= CAMPAIGN_LENGTH ? ALL_TIERS : [setup.tier];

/**
 * Retire du vivier les Némésis de chaque liste à éviter, dans l'ordre (la plus
 * importante d'abord) : une liste qui viderait le vivier est ignorée.
 */
const withoutAvoided = (
	pool: readonly Nemesis[],
	...avoidLists: ReadonlySet<string>[]
): readonly Nemesis[] =>
	avoidLists.reduce((kept, avoid) => {
		const fresh = kept.filter((n) => !avoid.has(n.id));
		return fresh.length > 0 ? fresh : kept;
	}, pool);

/**
 * Tire le boss du 5e affrontement parmi les boîtes possédées, en évitant les
 * Némésis déjà affrontées dans la campagne, puis si possible les récentes.
 * Sans boss possédé, pioche dans toute la liste et le signale (`fallback`).
 */
export const pickFifthBattleNemesis = (
	ownedExpansions: ReadonlySet<Expansion>,
	alreadyFaced: ReadonlySet<string>,
	random: Random = secureRandom,
	recent: ReadonlySet<string> = new Set(),
): { nemesis: Nemesis; fallback: boolean } => {
	const owned = fifthBattleNemeses.filter((n) =>
		isExpansionOwned(n.expansion, ownedExpansions),
	);
	const fallback = owned.length === 0;
	const pool = fallback ? fifthBattleNemeses : owned;
	return {
		nemesis: pickRandomItem(withoutAvoided(pool, alreadyFaced, recent), random),
		fallback,
	};
};

/**
 * Tire une némésis du palier parmi les boîtes possédées, hors des récentes
 * s'il en reste. S'il n'y en a aucune possédée, pioche dans toutes les boîtes
 * et le signale (`fallback`).
 */
export const pickNemesis = (
	tier: Tier,
	ownedExpansions: ReadonlySet<Expansion>,
	random: Random = secureRandom,
	recent: ReadonlySet<string> = new Set(),
): { nemesis: Nemesis; fallback: boolean } => {
	const pool = nemeses[tier];
	const owned = pool.filter((n) =>
		isExpansionOwned(n.expansion, ownedExpansions),
	);
	const fallback = owned.length === 0;
	return {
		nemesis: pickRandomItem(
			withoutAvoided(fallback ? pool : owned, recent),
			random,
		),
		fallback,
	};
};

/**
 * Tire `count` mages distincts (limité au nombre disponible) parmi les boîtes
 * possédées. S'il n'y en a aucun, pioche dans toutes les boîtes et le signale
 * (`fallback`).
 */
export const drawMages = (
	count: number,
	ownedExpansions: ReadonlySet<Expansion>,
	random: Random = secureRandom,
): { mages: Mage[]; fallback: boolean } => {
	const owned = allMages.filter((m) =>
		isExpansionOwned(m.expansion, ownedExpansions),
	);
	const fallback = owned.length === 0;
	const pool = fallback ? allMages : owned;
	return {
		mages: shuffle(pool, random).slice(0, Math.max(0, count)),
		fallback,
	};
};

/**
 * Tire un ami (ou un ennemi) par affrontement parmi les boîtes possédées, sans
 * doublon tant que le vivier suffit : au-delà, le tirage recommence au début du
 * vivier mélangé (`repeated`). S'il n'y en a aucun, pioche dans toutes les
 * boîtes et le signale (`fallback`).
 */
export const drawFriendFoes = (
	pool: FriendFoe[],
	count: number,
	ownedExpansions: ReadonlySet<Expansion>,
	random: Random = secureRandom,
): { drawn: FriendFoe[]; fallback: boolean; repeated: boolean } => {
	const owned = pool.filter((item) =>
		isExpansionOwned(item.expansion, ownedExpansions),
	);
	const fallback = owned.length === 0;
	const source = shuffle(fallback ? pool : owned, random);
	const drawn = Array.from(
		{ length: Math.max(0, count) },
		(_, i) => source[i % source.length],
	).filter((item): item is FriendFoe => item !== undefined);
	return { drawn, fallback, repeated: count > source.length };
};

export interface BuildOptions {
	/** Cartes exclues du marché. */
	bannedCards?: ReadonlySet<string>;
	/** Némésis des dernières expéditions, écartées si possible. */
	recentNemeses?: ReadonlySet<string>;
	random?: Random;
}

export const buildExpedition = (
	setup: SetupConfig,
	marketConfig: MarketCondition[],
	ownedExpansions: ReadonlySet<Expansion>,
	{
		bannedCards = new Set(),
		recentNemeses = new Set(),
		random = secureRandom,
	}: BuildOptions = {},
): { expedition: Expedition; warnings: string[] } => {
	const warnings: string[] = [];
	const missingTiers: Tier[] = [];
	const wanted = setup.numPlayers + setup.extraMages;
	let magesFallback = false;
	const tiers = getTiers(setup);
	const hasFifthBattle = setup.battleCount === LONG_CAMPAIGN_LENGTH;
	const battleCount = tiers.length + (hasFifthBattle ? 1 : 0);
	const friends = setup.friendsFoes
		? drawFriendFoes(allFriends, battleCount, ownedExpansions, random)
		: null;
	const foes = setup.friendsFoes
		? drawFriendFoes(allFoes, battleCount, ownedExpansions, random)
		: null;

	// Même ordre de tirage pour chaque affrontement (Némésis, mages, marché) :
	// le 5e s'ajoute après les autres sans changer leur tirage.
	const makeBattle = (index: number, tier: Tier, nemesis: Nemesis): Battle => {
		const drawn = drawMages(wanted, ownedExpansions, random);
		if (drawn.fallback) magesFallback = true;
		const friend = friends?.drawn[index];
		const foe = foes?.drawn[index];
		return {
			number: index + 1,
			tier,
			nemesis,
			mages: drawn.mages,
			...(friend && { friend }),
			...(foe && { foe }),
			supply: generateSupply(marketConfig, {
				ownedExpansions,
				xaxosOutcast: setup.xaxosOutcast,
				bannedCards,
				random,
			}),
			remainingResets: setup.marketResets,
			remainingRerolls: setup.cardRerolls,
		};
	};

	const battles: Battle[] = tiers.map((tier, index) => {
		const { nemesis, fallback } = pickNemesis(
			tier,
			ownedExpansions,
			random,
			recentNemeses,
		);
		if (fallback) missingTiers.push(tier);
		return makeBattle(index, tier, nemesis);
	});

	if (hasFifthBattle) {
		const { nemesis, fallback } = pickFifthBattleNemesis(
			ownedExpansions,
			new Set(battles.map((battle) => battle.nemesis.id)),
			random,
			recentNemeses,
		);
		if (fallback) {
			warnings.push(
				"Aucun boss du 5e affrontement dans les boîtes sélectionnées : il a été tiré parmi toutes les boîtes.",
			);
		}
		battles.push(makeBattle(battles.length, nemesis.tier, nemesis));
	}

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

	if (friends?.fallback || foes?.fallback) {
		warnings.push(
			"Aucun ami ou ennemi dans les boîtes sélectionnées (Le Commencement, The Caverns, The Abyss et vague 9) : ils ont été tirés parmi toutes les boîtes.",
		);
	} else if (friends?.repeated || foes?.repeated) {
		warnings.push(
			"Pas assez d'amis ou d'ennemis dans les boîtes sélectionnées pour en changer à chaque affrontement : certains reviennent.",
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
			story: generateStory(battles, setup.numPlayers, random),
		},
		warnings,
	};
};
