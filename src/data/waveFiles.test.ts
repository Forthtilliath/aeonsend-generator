import { describe, expect, test } from "bun:test";
import type { Expansion } from "../types";
import { CARD_FILES } from "./catalog";
import { EXPANSION_WAVES, waveBoxes } from "./expansions";
import { FR_MAGE_FILES, FR_NEMESIS_FILES } from "./fr";
import { US_MAGE_FILES, US_NEMESIS_FILES } from "./us";

/** Boîtes de la vague indiquée par le nom du fichier (`…/waveN.ts`). */
const boxesOfFile = (file: string): Expansion[] => {
	const wave = Number(file.match(/wave(\d+)\.ts$/)?.[1]);
	const found = EXPANSION_WAVES[wave - 1];
	if (!found) throw new Error(`${file} : vague inconnue`);
	return waveBoxes(found);
};

const FILES: Record<string, { expansion: Expansion; name: string }[]> = {
	...FR_MAGE_FILES,
	...US_MAGE_FILES,
	...FR_NEMESIS_FILES,
	...US_NEMESIS_FILES,
	...Object.fromEntries(
		Object.entries(CARD_FILES).map(([file, cards]) => [
			file,
			[...cards.gems, ...cards.relics, ...cards.spells],
		]),
	),
};

describe("un fichier de données par vague", () => {
	for (const [file, items] of Object.entries(FILES)) {
		test(`${file} : seulement des boîtes de sa vague`, () => {
			const boxes = boxesOfFile(file);
			expect(
				items
					.filter((item) => !boxes.includes(item.expansion))
					.map((item) => `${item.name} (${item.expansion})`),
			).toEqual([]);
		});
	}
});
