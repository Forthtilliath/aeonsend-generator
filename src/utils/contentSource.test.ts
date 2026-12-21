import { describe, expect, test } from "bun:test";
import { FORTH_BOX_1 } from "../data/expansions";
import { getContentSource, getSourceLabel } from "./contentSource";
import { wikiUrl } from "./wiki";

describe("getContentSource", () => {
	test("boîte VF : officiel, sauf texte encore traduit du wiki", () => {
		expect(getContentSource("Aeon's End")).toBe("official");
		expect(getContentSource("Le Commencement", true)).toBe("house");
	});

	test("boîte inédite en français : traduction maison", () => {
		expect(getContentSource("Past and Future")).toBe("house");
	});

	test("création : toujours création, même marquée traduction maison", () => {
		expect(getContentSource(FORTH_BOX_1)).toBe("creation");
		expect(getContentSource(FORTH_BOX_1, true)).toBe("creation");
	});

	test("libellé : aucun pour un texte officiel", () => {
		expect(getSourceLabel("official")).toBeNull();
		expect(getSourceLabel("house")).toBe("traduction maison");
		expect(getSourceLabel("creation")).toBe("création");
	});
});

describe("wikiUrl", () => {
	test("espaces en tirets bas, caractères spéciaux encodés", () => {
		expect(wikiUrl("Diamond Cluster")).toBe(
			"https://aeonsend.wiki.gg/wiki/Diamond_Cluster",
		);
		expect(wikiUrl("Xaxos: Ascended")).toBe(
			"https://aeonsend.wiki.gg/wiki/Xaxos%3A_Ascended",
		);
	});

	test("un nom ne peut pas sortir du wiki", () => {
		const url = new URL(wikiUrl("../../evil.com/x?y#z"));
		expect(url.origin).toBe("https://aeonsend.wiki.gg");
		expect(url.pathname.startsWith("/wiki/")).toBe(true);
	});
});
