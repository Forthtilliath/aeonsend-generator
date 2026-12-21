import { describe, expect, test } from "bun:test";
import { z } from "zod";
import type { Expansion } from "../types";
import { allCards, allMages, allNemeses } from "./catalog";
import { ALL_EXPANSIONS, isCreation, US_ONLY_EXPANSIONS } from "./expansions";
import { allFoes, allFriends } from "./friendsFoes";
import { MAGE_CARDS } from "./mageCards";
import { PHASE_LABELS } from "./phases";

// Schéma de toutes les données du jeu (script de contrôle de la saisie) :
// objets stricts (une clé mal orthographiée est refusée), bornes, boîtes
// connues, nom anglais exigé hors créations. Ce schéma ne sert qu'aux tests :
// il n'alourdit pas le bundle.

const text = z
	.string()
	.min(1)
	.refine((value) => value === value.trim(), "espaces en trop");
const id = z.string().regex(/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/);
const expansion = z.enum(ALL_EXPANSIONS as [Expansion, ...Expansion[]]);
const cost = z.number().int().min(0).max(9);
const keyword = z.enum(["duo", "echo", "link"]);
const tier = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
const breach = z.enum(["none", "open", "left", "bottom", "right", "top"]);
const phase = z.enum(
	Object.keys(PHASE_LABELS) as [
		keyof typeof PHASE_LABELS,
		...(keyof typeof PHASE_LABELS)[],
	],
);

/** Nom anglais obligatoire, sauf pour une création (pas de page du wiki). */
const withNameEn = <T extends { nameEn?: string; expansion: Expansion }>(
	schema: z.ZodType<T>,
) =>
	schema.refine(
		(item) => isCreation(item.expansion) || !!item.nameEn,
		"nom anglais manquant",
	);

const cardSchema = withNameEn(
	z.strictObject({
		id,
		name: text,
		nameEn: text.optional(),
		description: text,
		keyword: keyword.optional(),
		cost,
		developCost: cost.optional(),
		conditionalCost: z.literal(true).optional(),
		requiresXaxos: z.literal(true).optional(),
		expansion,
	}),
);

const startingCards = z
	.array(z.strictObject({ count: z.number().int().min(1), name: text }))
	.min(1);

// Nom anglais exigé pour les seules boîtes US : 46 mages des boîtes VF n'en ont
// pas encore, ni 11 titres (Les Parias, Retour à Gravehold, Le Village du Sud).
const mageSchema = z
	.strictObject({
		id,
		name: text,
		nameEn: text.optional(),
		title: z.string(),
		breachs: z.tuple([breach, breach, breach, breach]),
		complexity: z.number().int().min(1).max(10).optional(),
		abilityPhase: phase,
		abilityTitle: text,
		abilityDescription: text,
		abilityCharge: z.number().int().min(1).max(10),
		startingHand: startingCards.optional(),
		startingDeck: startingCards.optional(),
		boardNote: text.optional(),
		expansion,
	})
	.refine(
		(mage) => !US_ONLY_EXPANSIONS.has(mage.expansion) || !!mage.nameEn,
		"nom anglais manquant",
	);

const nemesisSchema = withNameEn(
	z.strictObject({
		id,
		name: text,
		nameEn: text.optional(),
		article: z.enum(["le", "la"]).optional(),
		difficulty: z.number().int().min(1).max(10),
		description: text,
		lore: text,
		tier,
		hp: z.number().int().min(1).optional(),
		expansion,
	}),
);

const friendFoeCard = z.strictObject({
	name: text,
	nameEn: text.optional(),
	description: text.optional(),
});

const friendFoeSchema = withNameEn(
	z.strictObject({
		id,
		kind: z.enum(["friend", "foe"]),
		name: text,
		nameEn: text.optional(),
		title: text.optional(),
		abilityTitle: text,
		abilityCharge: z.number().int().min(1).max(10),
		abilityDescription: text,
		setup: text.optional(),
		rule: text.optional(),
		deck: z.tuple([friendFoeCard, friendFoeCard, friendFoeCard, friendFoeCard]),
		extraCards: z.array(friendFoeCard).min(1).optional(),
		houseTranslation: z.literal(true).optional(),
		expansion,
	}),
);

const mageCard = z.strictObject({
	name: text,
	nameEn: text.optional(),
	type: z.enum([
		"gem",
		"relic",
		"spell",
		"minion",
		"ability",
		"treasure",
		"upgrade",
	]),
	cost: cost.optional(),
	description: z.string(),
	keyword: keyword.optional(),
	life: z.number().int().min(1).optional(),
	count: z.number().int().min(1).optional(),
});

const mageCardsSchema = z.strictObject({
	starters: z.array(mageCard),
	decks: z
		.array(
			z.strictObject({
				name: text,
				note: text.optional(),
				cards: z.array(mageCard).min(1),
			}),
		)
		.min(1)
		.optional(),
	houseTranslation: z.literal(true).optional(),
});

/** Éléments refusés par le schéma, avec la raison : vide si tout est valide. */
const invalid = <T>(
	items: [string, T][],
	schema: z.ZodType,
): Record<string, string[]> =>
	Object.fromEntries(
		items.flatMap(([key, item]) => {
			const result = schema.safeParse(item);
			return result.success
				? []
				: [
						[
							key,
							result.error.issues.map(
								(issue) => `${issue.path.join(".")} : ${issue.message}`,
							),
						],
					];
		}),
	);

const duplicates = (ids: string[]): string[] =>
	ids.filter((value, i) => ids.indexOf(value) !== i);

const cards = Object.values(allCards).flat();
const nemeses = Object.values(allNemeses).flat();
const friendsFoes = [...allFriends, ...allFoes];

describe("schéma des données du jeu", () => {
	test("cartes du marché", () => {
		expect(
			invalid(
				cards.map((c) => [c.id, c]),
				cardSchema,
			),
		).toEqual({});
	});

	test("mages", () => {
		expect(
			invalid(
				allMages.map((m) => [m.id, m]),
				mageSchema,
			),
		).toEqual({});
	});

	test("Némésis", () => {
		expect(
			invalid(
				nemeses.map((n) => [n.id, n]),
				nemesisSchema,
			),
		).toEqual({});
	});

	test("amis et ennemis", () => {
		expect(
			invalid(
				friendsFoes.map((f) => [f.id, f]),
				friendFoeSchema,
			),
		).toEqual({});
	});

	test("cartes des mages", () => {
		expect(invalid(Object.entries(MAGE_CARDS), mageCardsSchema)).toEqual({});
	});

	test("id uniques dans chaque catégorie (enregistrés par id sur l'appareil)", () => {
		expect({
			cards: duplicates(cards.map((c) => c.id)),
			mages: duplicates(allMages.map((m) => m.id)),
			nemeses: duplicates(nemeses.map((n) => n.id)),
			friendsFoes: duplicates(friendsFoes.map((f) => f.id)),
		}).toEqual({ cards: [], mages: [], nemeses: [], friendsFoes: [] });
	});
});
