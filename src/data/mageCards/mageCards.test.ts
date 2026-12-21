import { describe, expect, test } from "bun:test";
import type { MageCard, MageCardType } from "../../types";
import { allMages } from "../catalog";
import { isCreation } from "../expansions";
import {
	BASE_CARDS,
	expandStartingCards,
	getStartingCards,
	MAGE_CARDS,
} from ".";

const TYPES: ReadonlySet<MageCardType> = new Set<MageCardType>([
	"gem",
	"relic",
	"spell",
	"minion",
	"ability",
	"treasure",
	"upgrade",
]);

const allCardsOf = (id: string): MageCard[] => {
	const entry = MAGE_CARDS[id];
	if (!entry) return [];
	return [
		...entry.starters,
		...(entry.decks ?? []).flatMap((deck) => deck.cards),
	];
};

describe("cartes des mages", () => {
	test("chaque mage a ses cartes, et chaque entrée renvoie à un mage", () => {
		const ids = new Set(allMages.map((mage) => mage.id));
		for (const mage of allMages)
			expect({ id: mage.id, ok: mage.id in MAGE_CARDS }).toEqual({
				id: mage.id,
				ok: true,
			});
		for (const id of Object.keys(MAGE_CARDS))
			expect({ id, ok: ids.has(id) }).toEqual({ id, ok: true });
	});

	test("chaque carte de la main et de la pioche de départ est décrite", () => {
		for (const mage of allMages) {
			const known = new Set(
				[...(MAGE_CARDS[mage.id]?.starters ?? []), ...BASE_CARDS].map(
					(card) => card.name,
				),
			);
			for (const { name } of [
				...(mage.startingHand ?? []),
				...(mage.startingDeck ?? []),
			]) {
				expect({ mage: mage.name, name, known: known.has(name) }).toEqual({
					mage: mage.name,
					name,
					known: true,
				});
			}
		}
	});

	test("main et pioche dépliées : 5 cartes chacune, dans l'ordre du plateau", () => {
		for (const mage of allMages) {
			for (const cards of [mage.startingHand, mage.startingDeck]) {
				const names = expandStartingCards(mage, cards).map((card) => card.name);
				const expected = (cards ?? []).flatMap(({ count, name }) =>
					Array.from({ length: count }, () => name),
				);
				expect({ mage: mage.name, names }).toEqual({
					mage: mage.name,
					names: expected,
				});
				expect({ mage: mage.name, total: names.length }).toEqual({
					mage: mage.name,
					total: 5,
				});
			}
		}
	});

	test("chaque carte de départ propre au mage est dans sa main ou sa pioche", () => {
		for (const mage of allMages) {
			const shown = new Set(
				getStartingCards(mage).map(({ card }) => card.name),
			);
			for (const { name } of MAGE_CARDS[mage.id]?.starters ?? []) {
				expect({ mage: mage.name, name, shown: shown.has(name) }).toEqual({
					mage: mage.name,
					name,
					shown: true,
				});
			}
		}
	});

	test("chaque carte a un nom, un type, un texte et des nombres valides", () => {
		for (const id of Object.keys(MAGE_CARDS)) {
			for (const card of allCardsOf(id)) {
				const label = `${id} ${card.name}`;
				expect(card.name.trim(), label).toBe(card.name);
				expect(card.name, label).toBeTruthy();
				// Une création n'a pas de nom anglais (aucune page du wiki).
				const mage = allMages.find((m) => m.id === id);
				if (mage && !isCreation(mage.expansion))
					expect(card.nameEn?.trim(), label).toBeTruthy();
				expect(TYPES.has(card.type), label).toBe(true);
				expect(card.description.trim(), label).toBeTruthy();
				if (card.cost !== undefined) {
					expect(Number.isInteger(card.cost) && card.cost >= 0, label).toBe(
						true,
					);
				}
				if (card.count !== undefined) {
					expect(Number.isInteger(card.count) && card.count >= 1, label).toBe(
						true,
					);
				}
				expect(card.type === "minion", label).toBe(card.life !== undefined);
			}
		}
	});

	test("un mage n'a pas deux cartes du même nom et du même coût", () => {
		for (const id of Object.keys(MAGE_CARDS)) {
			const names = allCardsOf(id).map((card) => `${card.name} ${card.cost}`);
			expect({ id, names: new Set(names).size }).toEqual({
				id,
				names: names.length,
			});
		}
	});
});

describe("clés d'affichage", () => {
	// Les noms servent de clé React : un doublon mélangerait les cartes affichées.
	test("noms de paquets uniques par mage, cartes (nom et coût) uniques par paquet", () => {
		for (const [id, entry] of Object.entries(MAGE_CARDS)) {
			const decks = entry.decks ?? [];
			const deckNames = decks.map((deck) => deck.name);
			expect({ id, deckNames }).toEqual({
				id,
				deckNames: [...new Set(deckNames)],
			});
			for (const deck of decks) {
				const names = deck.cards.map((card) => `${card.name} ${card.cost}`);
				expect({ id, deck: deck.name, names }).toEqual({
					id,
					deck: deck.name,
					names: [...new Set(names)],
				});
			}
		}
	});
});
