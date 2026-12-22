import { z } from "zod/mini";
import { MAX_BATTLES } from "../data/campaign";
import { allCards, allMages, allNemeses } from "../data/catalog";
import { allFoes, allFriends } from "../data/friendsFoes";
import type {
	Battle,
	Card,
	CardType,
	Expedition,
	FriendFoe,
	Mage,
	Nemesis,
	SupplyCard,
} from "../types";
import { intBetween, marketConditionSchema, SETUP_LIMITS } from "./storage";

// L'expédition en cours est enregistrée sous une forme réduite : des id (mages,
// Némésis, cartes) au lieu des objets complets, retrouvés dans les données à la
// relecture. Une carte corrigée depuis s'affiche donc à jour, et une valeur
// modifiée à la main ne peut rien injecter : tout id inconnu, toute borne
// dépassée rejette l'expédition entière (on repart d'un écran vide).

const CARDS = new Map<string, { card: Card; type: CardType }>([
	...allCards.gems.map((card) => [card.id, { card, type: "gem" }] as const),
	...allCards.relics.map((card) => [card.id, { card, type: "relic" }] as const),
	...allCards.spells.map((card) => [card.id, { card, type: "spell" }] as const),
]);
const MAGES = new Map<string, Mage>(allMages.map((mage) => [mage.id, mage]));
const NEMESES = new Map<string, Nemesis>(
	Object.values(allNemeses)
		.flat()
		.map((nemesis) => [nemesis.id, nemesis]),
);

const byId = (items: FriendFoe[]) =>
	new Map<string, FriendFoe>(items.map((item) => [item.id, item]));
// Maps séparées : un ennemi enregistré à la place de l'ami est rejeté.
const FRIENDS = byId(allFriends);
const FOES = byId(allFoes);

const knownId = (known: ReadonlyMap<string, unknown>, label: string) =>
	z.string().check(
		z.maxLength(80),
		z.refine((id) => known.has(id), `${label} inconnu(e)`),
	);

/** Taille du marché (9 emplacements) et plafond des mages tirés. */
const MARKET_SIZE = 9;
/** Chaque relance sans remplacement ajoute une carte au marché. */
const MAX_SUPPLY = MARKET_SIZE + SETUP_LIMITS.cardRerolls[1];
const MAX_MAGES = SETUP_LIMITS.numPlayers[1] + SETUP_LIMITS.extraMages[1];
/** Plafond large : les textes de l'histoire font quelques centaines de caractères. */
const storyText = z.string().check(z.maxLength(2000));

const storedBattleSchema = z
	.object({
		number: intBetween(1, MAX_BATTLES),
		tier: z.literal([1, 2, 3, 4]),
		nemesis: knownId(NEMESES, "Némésis"),
		mages: z
			.array(knownId(MAGES, "Mage"))
			.check(z.minLength(1), z.maxLength(MAX_MAGES)),
		// Absents quand le réglage « Amis et ennemis » est coupé (et avant son ajout).
		friend: z.optional(knownId(FRIENDS, "Ami")),
		foe: z.optional(knownId(FOES, "Ennemi")),
		supply: z
			.array(
				z.object({
					id: knownId(CARDS, "Carte"),
					position: intBetween(1, MAX_SUPPLY),
					criteria: marketConditionSchema,
				}),
			)
			.check(z.maxLength(MAX_SUPPLY)),
		remainingResets: intBetween(0, SETUP_LIMITS.marketResets[1]),
		remainingRerolls: intBetween(0, SETUP_LIMITS.cardRerolls[1]),
		// Absent tant que l'affrontement n'est pas joué (et avant l'historique).
		result: z.optional(z.enum(["victory", "defeat"])),
		// Absente tant que personne n'est retenu (et avant son ajout).
		team: z.optional(
			z
				.array(knownId(MAGES, "Mage"))
				.check(z.maxLength(SETUP_LIMITS.numPlayers[1])),
		),
	})
	.check(
		z.refine(
			({ mages, team = [] }) =>
				new Set(team).size === team.length &&
				team.every((id) => mages.includes(id)),
			"Équipe : mage absent du tirage ou en double",
		),
	);

/** Expédition enregistrée, sans `null` : sert aussi à l'historique. */
export const storedExpeditionObjectSchema = z
	.object({
		/** Format de l'enregistrement : à incrémenter s'il change. */
		version: z.literal(1),
		id: z.string().check(z.minLength(1), z.maxLength(64)),
		battles: z
			.array(storedBattleSchema)
			.check(z.minLength(1), z.maxLength(MAX_BATTLES)),
		marketConfig: z
			.array(marketConditionSchema)
			.check(z.minLength(1), z.maxLength(MARKET_SIZE)),
		xaxosOutcast: z.boolean(),
		numPlayers: intBetween(...SETUP_LIMITS.numPlayers),
		story: z.object({
			intro: storyText,
			transitions: z.array(storyText).check(z.maxLength(MAX_BATTLES - 1)),
			epilogue: storyText,
		}),
		// Campagne pas à pas seulement (absent avant son ajout).
		revealedBattles: z.optional(intBetween(1, MAX_BATTLES)),
	})
	.check(
		z.refine(
			({ battles, numPlayers }) =>
				battles.every(({ team = [] }) => team.length <= numPlayers),
			"Équipe plus nombreuse que les joueurs",
		),
		z.refine(
			({ battles, revealedBattles = 1 }) => revealedBattles <= battles.length,
			"Plus d'affrontements révélés que de tirés",
		),
	);

/** Expédition en cours : `null` quand aucune n'est affichée. */
export const storedExpeditionSchema = z.nullable(storedExpeditionObjectSchema);

export type StoredExpedition = z.infer<typeof storedExpeditionObjectSchema>;

/** Forme enregistrée d'une expédition. */
export const toStoredExpedition = (
	expedition: Expedition,
): StoredExpedition => ({
	version: 1,
	id: expedition.id,
	battles: expedition.battles.map((battle) => ({
		number: battle.number,
		tier: battle.tier,
		nemesis: battle.nemesis.id,
		mages: battle.mages.map((mage) => mage.id),
		...(battle.friend && { friend: battle.friend.id }),
		...(battle.foe && { foe: battle.foe.id }),
		supply: battle.supply.map(({ id, position, criteria }) => ({
			id,
			position,
			criteria,
		})),
		remainingResets: battle.remainingResets,
		remainingRerolls: battle.remainingRerolls,
		...(battle.result && { result: battle.result }),
		...(battle.team && { team: battle.team }),
	})),
	marketConfig: expedition.marketConfig,
	xaxosOutcast: expedition.xaxosOutcast,
	numPlayers: expedition.numPlayers,
	story: expedition.story,
	...(expedition.revealedBattles !== undefined && {
		revealedBattles: expedition.revealedBattles,
	}),
});

/** Les id ont été vérifiés par le schéma : un manque ici est un bug. */
const found = <T>(value: T | undefined, id: string): T => {
	if (value === undefined) throw new Error(`Id introuvable : ${id}`);
	return value;
};

/** Expédition complète, à partir de sa forme enregistrée (déjà validée). */
export const fromStoredExpedition = (stored: StoredExpedition): Expedition => ({
	id: stored.id,
	battles: stored.battles.map(
		(battle): Battle => ({
			number: battle.number,
			tier: battle.tier,
			nemesis: found(NEMESES.get(battle.nemesis), battle.nemesis),
			mages: battle.mages.map((id) => found(MAGES.get(id), id)),
			...(battle.friend && {
				friend: found(FRIENDS.get(battle.friend), battle.friend),
			}),
			...(battle.foe && { foe: found(FOES.get(battle.foe), battle.foe) }),
			supply: battle.supply.map(({ id, position, criteria }): SupplyCard => {
				const { card, type } = found(CARDS.get(id), id);
				return { ...card, type, position, criteria };
			}),
			remainingResets: battle.remainingResets,
			remainingRerolls: battle.remainingRerolls,
			...(battle.result && { result: battle.result }),
			...(battle.team && { team: battle.team }),
		}),
	),
	marketConfig: stored.marketConfig,
	xaxosOutcast: stored.xaxosOutcast,
	numPlayers: stored.numPlayers,
	story: stored.story,
	...(stored.revealedBattles !== undefined && {
		revealedBattles: stored.revealedBattles,
	}),
});
