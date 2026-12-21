import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getMageBoard, getMageTile } from "../../data/artwork";
import { getMageBreaches, getMageExtraBreaches } from "../../data/breachTiles";
import { allMages } from "../../data/catalog";
import { isCreation, US_ONLY_EXPANSIONS } from "../../data/expansions";
import type { Mage } from "../../types";
import { wikiUrl } from "../../utils/wiki";
import { BreachTiles } from "./BreachTiles";
import { MageBoard } from "./MageBoard";
import { MageModal } from "./MageModal";

const find = (label: string, predicate: (mage: Mage) => boolean): Mage => {
	const mage = allMages.find(predicate);
	if (!mage) throw new Error(`aucun mage ${label}`);
	return mage;
};
const placedOf = (mage: Mage) =>
	[...getMageBreaches(mage), ...getMageExtraBreaches(mage)].filter(
		(placed) => placed !== null,
	);

const withBoard = find("avec plateau", (mage) => !!getMageBoard(mage.name));
const withTile = find("avec tuile", (mage) => !!getMageTile(mage.name));
/** Même mage sous un autre nom : aucun plateau scanné ne lui correspond. */
const withoutBoard: Mage = { ...withBoard, name: "Mage sans plateau" };

describe("MageModal", () => {
	test("rien quand aucun mage n'est choisi", () => {
		render(<MageModal mage={null} onClose={() => {}} />);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("avec plateau : image, titre, pouvoir, charges et complexité", () => {
		render(<MageModal mage={withBoard} onClose={() => {}} />);
		expect(
			screen.getByRole("img", { name: `Plateau de ${withBoard.name}` }),
		).toBeTruthy();
		expect(screen.getByText(withBoard.abilityTitle)).toBeTruthy();
		expect(
			screen.getByRole("img", {
				name: `${withBoard.abilityCharge} charges pour activer le pouvoir`,
			}),
		).toBeTruthy();
		if (withBoard.complexity !== undefined) {
			expect(screen.getByText(`${withBoard.complexity} / 10`)).toBeTruthy();
		}
	});

	test("sans plateau ni complexité : ni image ni jauge", () => {
		render(
			<MageModal
				mage={{ ...withoutBoard, complexity: undefined }}
				onClose={() => {}}
			/>,
		);
		expect(screen.queryByRole("img", { name: /^Plateau de/ })).toBeNull();
		expect(screen.queryByText("Complexité")).toBeNull();
	});

	test("pouvoir à choix : « OU » sur sa propre ligne", () => {
		render(
			<MageModal
				mage={{
					...withoutBoard,
					abilityDescription: "Gagnez 2 vie OU piochez 1 carte",
				}}
				onClose={() => {}}
			/>,
		);
		expect(screen.getByText("Gagnez 2 vie")).toBeTruthy();
		expect(screen.getByText("OU").tagName).toBe("P");
		expect(screen.getByText("piochez 1 carte")).toBeTruthy();
	});

	test("boîte US : pastille « traduction maison » et lien vers le wiki", () => {
		const us = find("d'une boîte US", (mage) =>
			US_ONLY_EXPANSIONS.has(mage.expansion),
		);
		render(<MageModal mage={us} onClose={() => {}} />);
		expect(screen.getByText("traduction maison")).toBeTruthy();
		expect(
			screen.getByRole("link", { name: /sur le wiki/ }).getAttribute("href"),
		).toBe(wikiUrl(us.nameEn ?? ""));
	});

	test("création : pastille « création », sans lien vers le wiki", () => {
		const creation = find("créé", (mage) => isCreation(mage.expansion));
		render(<MageModal mage={creation} onClose={() => {}} />);
		expect(screen.getByText("création")).toBeTruthy();
		expect(screen.queryByRole("link")).toBeNull();
	});
});

describe("MageBoard", () => {
	test("la tuile Forme se retourne d'un clic", async () => {
		const user = userEvent.setup();
		const tile = getMageTile(withTile.name);
		const board = getMageBoard(withTile.name);
		if (!tile || !board) throw new Error("tuile ou plateau manquant");
		render(<MageBoard board={board} mageName={withTile.name} tile={tile} />);
		const button = screen.getByRole("button", { name: new RegExp(tile.name) });
		expect(button.getAttribute("aria-pressed")).toBe("false");
		expect(button.getAttribute("aria-label")).toStartWith(tile.front.label);
		await user.click(button);
		expect(button.getAttribute("aria-pressed")).toBe("true");
		expect(button.getAttribute("aria-label")).toStartWith(tile.back.label);
	});

	test("sans tuile : ni bouton ni légende", () => {
		render(<MageBoard board="/plateau.avif" mageName="Test" />);
		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.queryByText(/pour la retourner/)).toBeNull();
	});
});

describe("BreachTiles", () => {
	const twoSidedMage = find("avec brèche recto verso", (mage) =>
		placedOf(mage).some((placed) => placed.tile.closed),
	);
	const oneSidedMage = find("avec brèche à une face", (mage) =>
		placedOf(mage).some((placed) => !placed.tile.closed),
	);

	test("sélectionner, retourner puis désélectionner une tuile", async () => {
		const user = userEvent.setup();
		const placed = placedOf(twoSidedMage).find((p) => p.tile.closed);
		if (!placed) throw new Error("brèche introuvable");
		render(<BreachTiles mage={twoSidedMage} />);
		const [button] = screen.getAllByRole("button", {
			name: new RegExp(`^${placed.tile.name} .*: agrandir$`),
		});
		if (!button) throw new Error("bouton introuvable");

		await user.click(button);
		expect(button.getAttribute("aria-pressed")).toBe("true");
		const zoom = screen.getByRole("img", {
			name: new RegExp(`^${placed.tile.name} `),
		});
		const before = zoom.getAttribute("aria-label");
		await user.click(
			screen.getByRole("button", { name: "Retourner la tuile" }),
		);
		expect(zoom.getAttribute("aria-label")).not.toBe(before);

		await user.click(button);
		expect(button.getAttribute("aria-pressed")).toBe("false");
		expect(
			screen.queryByRole("button", { name: "Retourner la tuile" }),
		).toBeNull();
	});

	test("tuile à une seule face : pas de bouton « Retourner »", async () => {
		const user = userEvent.setup();
		const placed = placedOf(oneSidedMage).find((p) => !p.tile.closed);
		if (!placed) throw new Error("brèche introuvable");
		render(<BreachTiles mage={oneSidedMage} />);
		const [button] = screen.getAllByRole("button", {
			name: new RegExp(`^${placed.tile.name} .*: agrandir$`),
		});
		await user.click(button as HTMLElement);
		expect(
			screen.getByRole("button", { name: "Fermer la brèche agrandie" }),
		).toBeTruthy();
		expect(
			screen.queryByRole("button", { name: "Retourner la tuile" }),
		).toBeNull();
	});
});
