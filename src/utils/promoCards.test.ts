import { describe, expect, test } from "bun:test";
import { ALL_CARDS } from "./cardBans";
import { getExcludedIds, isPromoCard, PROMO_IDS } from "./promoCards";

describe("promoCards", () => {
	test("une promo a un id en P suivi de chiffres", () => {
		expect(isPromoCard({ id: "P06" })).toBe(true);
		expect(isPromoCard({ id: "P124" })).toBe(true);
		expect(isPromoCard({ id: "GE14" })).toBe(false);
		expect(isPromoCard({ id: "PF01" })).toBe(false);
	});

	test("24 promos, chacune rangée dans une boîte", () => {
		expect(PROMO_IDS.size).toBe(24);
		const promos = ALL_CARDS.filter(isPromoCard);
		expect(promos.every((card) => card.expansion !== "Inconnue")).toBe(true);
	});

	test("promos masquées : exclues en plus des bans, sans les modifier", () => {
		const userBanned = new Set(["GE14"]);
		const hidden = getExcludedIds(userBanned, false);
		expect(hidden.has("GE14")).toBe(true);
		expect(hidden.has("P06")).toBe(true);
		expect(userBanned.size).toBe(1);
		expect(getExcludedIds(userBanned, true)).toBe(userBanned);
	});
});
