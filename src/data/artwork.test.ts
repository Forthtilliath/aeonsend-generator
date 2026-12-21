import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { slugify } from "../utils/slug";
import { allMages, allNemeses } from "./catalog";

describe("format des images", () => {
	// L'app ne charge que les .avif : un scan oublié en JPEG resterait invisible.
	test.each(["mages", "nemeses", "breaches", "mage-tiles"])(
		"%s : toutes en AVIF (sinon lancer « bun run images »)",
		(folder) => {
			const files = readdirSync(
				new URL(`../assets/${folder}`, import.meta.url),
			);
			expect(files.filter((file) => !file.endsWith(".avif"))).toEqual([]);
		},
	);
});

describe("plateaux des mages", () => {
	test("chaque plateau correspond à un mage (slug de son nom)", () => {
		const slugs = new Set(allMages.map((mage) => slugify(mage.name)));
		const files = readdirSync(new URL("../assets/mages", import.meta.url));
		const orphans = files.filter(
			(file) => !slugs.has(file.replace(/\.avif$/, "")),
		);
		expect(orphans).toEqual([]);
	});
});

describe("illustrations des Némésis", () => {
	const slugs = new Set(
		Object.values(allNemeses)
			.flat()
			.map((nemesis) => slugify(nemesis.name)),
	);
	const files = readdirSync(new URL("../assets/nemeses", import.meta.url));

	test("chaque image correspond à une Némésis (même slug que le script)", () => {
		const orphans = files.filter(
			(file) => !slugs.has(file.replace(/\.avif$/, "")),
		);
		expect(orphans).toEqual([]);
	});

	test("slugify suit la règle du script PowerShell", () => {
		expect(slugify("Cœur de la corruption")).toBe("coeur-de-la-corruption");
		expect(slugify("Masque Tordu (Beyond the Breach)")).toBe(
			"masque-tordu-beyond-the-breach",
		);
		expect(slugify("Titan de l'Ombre")).toBe("titan-de-l-ombre");
	});
});
