import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { z } from "zod";
import {
	breachTilesData,
	closedRotation,
	getBreachTile,
	getMageBreaches,
	getMageExtraBreaches,
} from "./breachTiles";
import raw from "./breachTiles.json";
import { allMages } from "./catalog";

const box = z.object({
	box: z.tuple([z.number(), z.number(), z.number(), z.number()]),
	text: z.string().min(1),
});

const tileSchema = z
	.strictObject({
		name: z.string().min(1),
		numeral: z.enum(["I", "II", "III", "IV"]).optional(),
		effect: z.string().min(1).optional(),
		open: z.strictObject({
			file: z.string().min(1),
			// Zone découpée (x, y, largeur, hauteur) quand la brèche est posée sur un plateau.
			crop: z
				.tuple([z.number(), z.number(), z.number(), z.number()])
				.optional(),
			panel: z.boolean().optional(),
			boxes: z.array(box).min(1),
		}),
		closed: z
			.strictObject({
				file: z.string().min(1),
				rotate: z.union([
					z.literal(0),
					z.literal(90),
					z.literal(180),
					z.literal(270),
				]),
				template: z.enum(["lucien", "artificial"]).optional(),
				name: z.string().optional(),
				effect: z.string().optional(),
				costs: z.array(z.number().int().min(0)).length(4).optional(),
				focus: z.number().int().min(0).optional(),
				open: z.number().int().min(0).optional(),
				center: z.array(z.number()).length(2).optional(),
				edges: z.array(z.number()).length(4).optional(),
				boxes: z.array(box).optional(),
			})
			.optional(),
	})
	// Les coûts imprimés de la face fermée dépendent du numéro.
	.refine((tile) => !tile.closed || tile.numeral, "numéro requis");

const schema = z.strictObject({
	tiles: z.record(z.string().regex(/^[a-z0-9-]+$/), tileSchema),
	mages: z.record(
		z.string(),
		z.strictObject({
			breaches: z
				.partialRecord(z.enum(["1", "2", "3", "4"]), z.string())
				.optional(),
			extras: z.array(z.string()).min(1).optional(),
		}),
	),
});

describe("tuiles de brèches", () => {
	test("le JSON respecte son schéma", () => {
		expect(schema.safeParse(raw).error?.issues).toBeUndefined();
	});

	test("chaque mage référencé existe et chaque tuile est connue", () => {
		const ids = new Set(allMages.map((mage) => mage.id));
		for (const [mageId, entry] of Object.entries(breachTilesData.mages)) {
			expect(ids.has(mageId)).toBe(true);
			const used = [
				...Object.values(entry.breaches ?? {}),
				...(entry.extras ?? []),
			];
			for (const id of used) expect(breachTilesData.tiles[id]).toBeDefined();
		}
	});

	test("chaque mage a ses tuiles, avec une face fermée là où il en faut", () => {
		for (const mage of allMages) {
			const placed = getMageBreaches(mage);
			mage.breachs.forEach((breach, idx) => {
				const tile = placed[idx];
				if (breach === "none") {
					expect(tile).toBeNull();
					return;
				}
				expect(tile).not.toBeNull();
				if (breach !== "open") expect(tile?.tile.closed).toBeDefined();
			});
		}
	});

	test("une brèche spéciale n'occupe pas un emplacement vide", () => {
		for (const mage of allMages) {
			const special = breachTilesData.mages[mage.id]?.breaches ?? {};
			for (const slot of Object.keys(special)) {
				expect(mage.breachs[Number(slot) - 1]).not.toBe("none");
			}
		}
	});

	test("chaque face utilisée a son image", () => {
		const files = new Set(
			readdirSync(new URL("../assets/breaches", import.meta.url)),
		);
		for (const mage of allMages) {
			const tiles = [...getMageBreaches(mage), ...getMageExtraBreaches(mage)];
			for (const placed of tiles) {
				if (!placed) continue;
				expect(files.has(`${placed.id}-open.avif`)).toBe(true);
				if (placed.tile.closed) {
					expect(files.has(`${placed.id}-closed.avif`)).toBe(true);
				}
			}
		}
	});

	test("rotation des faces fermées", () => {
		const standard = getBreachTile("standard-2");
		const lucien = getBreachTile("channel");
		expect(closedRotation(standard, "bottom")).toBe(0);
		expect(closedRotation(standard, "left")).toBe(90);
		expect(closedRotation(standard, "right")).toBe(270);
		expect(closedRotation(lucien, "top")).toBe(0);
		expect(closedRotation(lucien, "bottom")).toBe(180);
	});
});
