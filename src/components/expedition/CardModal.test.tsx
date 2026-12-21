import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { at } from "../../testing/at";
import { fixedSupply } from "../../testing/fixtures";
import { wikiUrl } from "../../utils/wiki";
import { CardModal } from "./CardModal";

describe("CardModal", () => {
	test("rien quand aucune carte n'est choisie", () => {
		render(<CardModal card={null} onClose={() => {}} />);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("carte agrandie, avec sa boîte et sa page du wiki", () => {
		const card = at(fixedSupply(), 0);
		render(<CardModal card={card} onClose={() => {}} />);
		expect(screen.getByRole("dialog", { name: card.name })).toBeTruthy();
		expect(screen.getByText(card.expansion)).toBeTruthy();
		expect(
			screen.getByRole("link", { name: /sur le wiki/ }).getAttribute("href"),
		).toBe(wikiUrl(card.nameEn ?? ""));
	});
});
