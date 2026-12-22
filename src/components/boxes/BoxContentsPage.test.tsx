import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BoxContentsPage } from "./BoxContentsPage";

const detail = () => document.getElementById("box-detail") as HTMLElement;
const detailTitle = () =>
	document.getElementById("box-detail-title")?.textContent;

describe("BoxContentsPage", () => {
	test("affiche Aeon's End par défaut, puis la boîte choisie", async () => {
		const user = userEvent.setup();
		render(<BoxContentsPage />);
		expect(detailTitle()).toBe("Aeon's End");

		await user.click(screen.getByRole("button", { name: "Les Parias" }));
		expect(detailTitle()).toBe("Les Parias");
		expect(
			screen
				.getByRole("button", { name: "Les Parias" })
				.getAttribute("aria-current"),
		).toBe("true");
	});

	test("une boîte vide le dit, une carte s'agrandit", async () => {
		const user = userEvent.setup();
		render(<BoxContentsPage />);
		await user.click(screen.getByRole("button", { name: "Secrets Enfouis" }));
		expect(
			within(detail()).getAllByText("Aucun dans cette boîte.").length,
		).toBe(2);

		const card = within(detail())
			.getAllByRole("button")
			.find((button) => button.textContent?.includes("Coût :"));
		if (!card) throw new Error("aucune carte dans Secrets Enfouis");
		await user.click(card);
		expect(screen.getByRole("dialog")).toBeTruthy();
	});

	test("amis et ennemis : absents d'une boîte qui n'en a pas, fiche en fenêtre sinon", async () => {
		const user = userEvent.setup();
		render(<BoxContentsPage />);
		expect(within(detail()).queryByText(/Amis et ennemis/)).toBeNull();

		await user.click(screen.getByRole("button", { name: "Le Commencement" }));
		expect(within(detail()).getByText(/Amis et ennemis/)).toBeTruthy();
		expect(screen.queryByRole("dialog")).toBeNull();
		// Une colonne d'amis, une d'ennemis (4 et 4 dans Le Commencement).
		for (const [column, label] of [
			["Amis", "Ami"],
			["Ennemis", "Ennemi"],
		] as const) {
			const items = within(
				within(detail()).getByRole("list", { name: column }),
			).getAllByRole("listitem");
			expect(items).toHaveLength(4);
			for (const item of items) {
				expect(within(item).getByText(label, { exact: true })).toBeTruthy();
				// Hors tirage, rien ne pose data-revealed : une animation .anim-*
				// resterait figée sur sa première image, invisible.
				expect(item.className).not.toContain("anim-");
			}
		}
		await user.click(
			within(detail()).getByRole("button", { name: /Adelheim, le Forgeron/ }),
		);
		const dialog = screen.getByRole("dialog", {
			name: "Adelheim, le Forgeron",
		});
		const wiki = within(dialog).getByRole("link", {
			name: /Adelheim, the Blacksmith sur le wiki/,
		});
		expect(wiki.getAttribute("href")).toBe(
			"https://aeonsend.wiki.gg/wiki/Adelheim%2C_the_Blacksmith",
		);
		expect(wiki.getAttribute("rel")).toBe("noopener noreferrer");
		expect(within(dialog).getByText("traduction maison")).toBeTruthy();
		expect(within(dialog).getByText("Paquet")).toBeTruthy();

		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("Némésis : fiche en fenêtre, boss du 5e affrontement signalé", async () => {
		const user = userEvent.setup();
		render(<BoxContentsPage />);
		await user.click(screen.getByRole("button", { name: "Legacy" }));
		await user.click(
			within(detail()).getByRole("button", { name: /^Deathmind/ }),
		);
		const dialog = screen.getByRole("dialog", { name: "Deathmind" });
		expect(within(dialog).getByText("Némésis · palier 4")).toBeTruthy();
		expect(within(dialog).getByText("Vie : 80")).toBeTruthy();
		expect(within(dialog).getByText(/boss du 5e affrontement/)).toBeTruthy();
		expect(
			within(dialog).getByRole("link", { name: /Deathmind sur le wiki/ }),
		).toBeTruthy();

		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("cartes promo : losange expliqué par une légende", async () => {
		const user = userEvent.setup();
		render(<BoxContentsPage />);
		await user.click(screen.getByRole("button", { name: "Le Commencement" }));
		expect(
			within(detail()).getByText(/Carte promo : tirée seulement si/),
		).toBeTruthy();
		const promos = within(detail())
			.getAllByRole("button")
			.filter((button) => button.textContent?.includes("(promo)"));
		expect(promos).toHaveLength(3);

		// Sans promo, pas de légende.
		await user.click(screen.getByRole("button", { name: "Le Vide" }));
		expect(within(detail()).queryByText(/Carte promo :/)).toBeNull();
	});
});
