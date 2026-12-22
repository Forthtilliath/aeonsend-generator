import { z } from "zod/mini";
import { MAX_BATTLES } from "../data/campaign";
import {
	CARDS,
	FOES,
	FRIENDS,
	knownId,
	MAGES,
	MARKET_SIZE,
	MAX_MAGES,
	MAX_SUPPLY,
	NEMESES,
} from "./expedition";
import { intBetween, marketConditionSchema, SETUP_LIMITS } from "./storage";

// Expédition partagée par lien : forme courte (clés d'une lettre, des id, et
// pour chaque carte l'emplacement du marché qu'elle occupe), sans histoire ni
// issues. Le lien vient de n'importe qui : tout est vérifié, et la première
// anomalie fait refuser le lien entier.

/** Version du format du lien : à incrémenter s'il change. */
export const SHARE_VERSION = 1;

const unique = (ids: readonly string[]): boolean =>
	new Set(ids).size === ids.length;

const sharedBattleSchema = z.object({
	/** Palier. */
	t: z.literal([1, 2, 3, 4]),
	/** Némésis. */
	n: knownId(NEMESES, "Némésis"),
	/** Mages tirés. */
	g: z
		.array(knownId(MAGES, "Mage"))
		.check(
			z.minLength(1),
			z.maxLength(MAX_MAGES),
			z.refine(unique, "Mage en double"),
		),
	f: z.optional(knownId(FRIENDS, "Ami")),
	e: z.optional(knownId(FOES, "Ennemi")),
	/** Marché : [id de la carte, emplacement dans `m`]. */
	s: z
		.array(z.tuple([knownId(CARDS, "Carte"), intBetween(0, MARKET_SIZE - 1)]))
		.check(
			z.maxLength(MAX_SUPPLY),
			z.refine(
				(cards) => unique(cards.map(([id]) => id)),
				"Carte en double au marché",
			),
		),
});

export const sharedExpeditionSchema = z
	.object({
		v: z.literal(SHARE_VERSION),
		/** Joueurs. */
		p: intBetween(...SETUP_LIMITS.numPlayers),
		/** Xaxos : Paria remplace Gravehold. */
		x: z.boolean(),
		/** Réinitialisations et relances par affrontement. */
		r: intBetween(...SETUP_LIMITS.marketResets),
		c: intBetween(...SETUP_LIMITS.cardRerolls),
		/** Emplacements du marché. */
		m: z
			.array(marketConditionSchema)
			.check(z.minLength(1), z.maxLength(MARKET_SIZE)),
		b: z
			.array(sharedBattleSchema)
			.check(z.minLength(1), z.maxLength(MAX_BATTLES)),
	})
	.check(
		z.refine(
			({ b, m }) => b.every(({ s }) => s.every(([, slot]) => slot < m.length)),
			"Carte rangée hors du marché",
		),
	);

export type SharedExpedition = z.infer<typeof sharedExpeditionSchema>;
