import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ALL_CARDS } from "../../utils/cardBans";
import GenExpedition from "./GenExpedition";

const results = () => document.getElementById("expedition-results");
const generateButton = () => screen.getByRole("button", { name: /^Générer/ });
const stored = (key: string): unknown =>
	JSON.parse(localStorage.getItem(key) ?? "null");

describe("GenExpedition", () => {
	test("générer affiche les résultats, libellé selon le nombre de combats", async () => {
		const user = userEvent.setup();
		render(<GenExpedition />);
		expect(generateButton().textContent).toContain(
			"campagne de 4 affrontements",
		);
		expect(results()).toBeNull();
		await user.click(generateButton());
		expect(results()).not.toBeNull();
	});

	test("historique : le tirage y figure, se rejoue et se reprend", async () => {
		const user = userEvent.setup();
		render(<GenExpedition />);
		await user.click(generateButton());
		await user.click(
			screen.getAllByRole("button", { name: "Victoire" })[0] as HTMLElement,
		);
		await user.click(screen.getByRole("button", { name: "Historique" }));
		const dialog = await screen.findByRole("dialog", { name: "Historique" });
		expect(within(dialog).getByText("Affichée")).toBeTruthy();
		expect(within(dialog).getByText(/1 victoire, 0 défaite/)).toBeTruthy();
		// Rejouer : même expédition, issues effacées.
		await user.click(within(dialog).getByRole("button", { name: "Rejouer" }));
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(results()).not.toBeNull();
		expect(
			screen.queryAllByRole("button", { name: "Victoire", pressed: true }),
		).toHaveLength(0);
		await user.click(screen.getByRole("button", { name: "Historique" }));
		const reopened = await screen.findByRole("dialog", { name: "Historique" });
		const [replayed, original] = Array.from(
			within(reopened).getByRole("list", { name: "Expéditions passées" })
				.children,
		) as HTMLElement[];
		if (!replayed || !original) throw new Error("deux expéditions attendues");
		await user.click(
			within(original).getByRole("button", { name: "Reprendre" }),
		);
		expect(
			screen.getAllByRole("button", { name: "Victoire", pressed: true }),
		).toHaveLength(1);
	});

	test("campagne pas à pas : la suite se révèle après une victoire", async () => {
		const user = userEvent.setup();
		render(<GenExpedition />);
		await user.click(
			screen.getByRole("switch", { name: /Campagne pas à pas/ }),
		);
		await user.click(generateButton());
		const battles = () =>
			screen.queryAllByRole("region", { name: /^Affrontement \d/ });
		expect(battles()).toHaveLength(1);
		expect(screen.getByText(/Il se révélera quand/)).toBeTruthy();
		await user.click(screen.getByRole("button", { name: "Victoire" }));
		expect(battles()).toHaveLength(2);
		await user.click(
			screen.getByRole("button", { name: "Révéler maintenant" }),
		);
		expect(battles()).toHaveLength(3);
	});

	test("libellé d'un affrontement seul, avec son palier", () => {
		localStorage.setItem(
			"setupConfig",
			JSON.stringify({
				numPlayers: 2,
				extraMages: 2,
				battleCount: 1,
				tier: 3,
				marketResets: 1,
				cardRerolls: 2,
				removeExcess: true,
			}),
		);
		render(<GenExpedition />);
		expect(generateButton().textContent).toContain("affrontement de palier 3");
	});

	test("sans boîte autonome enregistrée : Aeon's End cochée, tirage possible", async () => {
		const user = userEvent.setup();
		localStorage.setItem("ownedExpansions", '["Le Vide"]');
		render(<GenExpedition />);
		expect((generateButton() as HTMLButtonElement).disabled).toBe(false);
		await user.click(generateButton());
		expect(results()).not.toBeNull();
		await user.click(screen.getByRole("button", { name: "Réglages" }));
		const aeonsEnd = await screen.findByRole("button", {
			name: "Aeon's End (autonome)",
		});
		expect(aeonsEnd.getAttribute("aria-pressed")).toBe("true");
	});

	test("la dernière boîte autonome cochée ne se décoche pas", async () => {
		const user = userEvent.setup();
		localStorage.setItem("ownedExpansions", '["Legacy","Le Vide"]');
		render(<GenExpedition />);
		await user.click(screen.getByRole("button", { name: "Réglages" }));
		const legacy = await screen.findByRole("button", {
			name: "Legacy (autonome)",
		});
		expect(legacy.getAttribute("aria-disabled")).toBe("true");
		await user.click(legacy);
		expect(legacy.getAttribute("aria-pressed")).toBe("true");
		expect(localStorage.getItem("ownedExpansions")).toBe(
			'["Legacy","Le Vide"]',
		);

		// Une autre boîte autonome cochée : Legacy redevient décochable.
		await user.click(
			screen.getByRole("button", { name: "Les Parias (autonome)" }),
		);
		expect(legacy.getAttribute("aria-disabled")).toBeNull();
		await user.click(legacy);
		expect(stored("ownedExpansions")).toEqual(["Le Vide", "Les Parias"]);
	});

	test("avertissement affiché puis fermé", async () => {
		const user = userEvent.setup();
		localStorage.setItem(
			"cardBans",
			JSON.stringify({ banned: ALL_CARDS.map((card) => card.id) }),
		);
		render(<GenExpedition />);
		await user.click(generateButton());
		const alert = screen.getByRole("alert");
		expect(alert.textContent).toContain("Marché incomplet");
		await user.click(
			within(alert).getByRole("button", { name: "Fermer l'avertissement" }),
		);
		expect(screen.queryByRole("alert")).toBeNull();
	});

	test("l'expédition en cours survit au rechargement de la page", async () => {
		const user = userEvent.setup();
		const first = render(<GenExpedition />);
		await user.click(generateButton());
		const shown = results()?.textContent;
		first.unmount();
		render(<GenExpedition />);
		expect(results()?.textContent).toBe(shown);
	});

	test("régénérer demande confirmation, « Annuler » garde l'expédition", async () => {
		const user = userEvent.setup();
		render(<GenExpedition />);
		await user.click(generateButton());
		const storedId = () => (stored("expedition") as { id: string }).id;
		const first = storedId();

		await user.click(generateButton());
		const confirm = screen.getByRole("alertdialog");
		expect(confirm.textContent).toContain("Remplacer l'expédition en cours");
		await user.click(within(confirm).getByRole("button", { name: "Annuler" }));
		expect(screen.queryByRole("alertdialog")).toBeNull();
		expect(storedId()).toBe(first);

		await user.click(generateButton());
		await user.click(screen.getByRole("button", { name: "Générer à nouveau" }));
		expect(screen.queryByRole("alertdialog")).toBeNull();
		expect(storedId()).not.toBe(first);
	});

	test("les réglages modifiés sont enregistrés", async () => {
		const user = userEvent.setup();
		render(<GenExpedition />);
		await user.click(screen.getByRole("button", { name: "Réglages" }));
		const clearAll = await screen.findByRole("button", {
			name: "Tout décocher",
		});
		await user.click(clearAll);
		// La première boîte autonome reste cochée.
		expect(stored("ownedExpansions")).toEqual(["Aeon's End"]);
		expect((clearAll as HTMLButtonElement).disabled).toBe(true);
	});

	describe("localStorage corrompu ou hostile : démarrage par défaut", () => {
		const hostile: Record<string, string[]> = {
			setupConfig: [
				"{pas du json",
				'{"numPlayers":99,"extraMages":2,"battleCount":4,"tier":1,"marketResets":1,"cardRerolls":2,"removeExcess":true}',
				'"<img src=x onerror=alert(1)>"',
			],
			ownedExpansions: ['["Boîte inventée"]', '{"length":3}', "42"],
			cardBans: ['{"banned":"AE01"}', `{"banned":["${"x".repeat(500)}"]}`],
			customMarket: ['[{"type":"gem"}]', '{"__proto__":{"polluted":1}}'],
			userMarketPresets: [
				'[{"id":"a","name":"","config":[]}]',
				JSON.stringify(Array.from({ length: 51 }, () => ({}))),
			],
			expedition: [
				'{"version":1}',
				'{"version":1,"id":"x","battles":[{"nemesis":"<img src=x>"}]}',
				"[]",
			],
			selectedMarket: [
				'"../../etc/passwd"',
				'"<script>"',
				"null",
				'"preset-supprime"',
			],
		};
		for (const [key, values] of Object.entries(hostile)) {
			for (const value of values) {
				test(`${key} = ${value.slice(0, 40)}`, async () => {
					const user = userEvent.setup();
					localStorage.setItem(key, value);
					render(<GenExpedition />);
					expect(generateButton().textContent).toContain("campagne de 4");
					await user.click(generateButton());
					expect(results()).not.toBeNull();
					expect(({} as Record<string, unknown>).polluted).toBeUndefined();
				});
			}
		}
	});

	describe("changer de boîtes pendant une expédition", () => {
		const startAndChange = async () => {
			const user = userEvent.setup();
			render(<GenExpedition />);
			await user.click(generateButton());
			await user.click(screen.getByRole("button", { name: "Réglages" }));
			await user.click(
				await screen.findByRole("button", { name: "Tout décocher" }),
			);
			return user;
		};

		test("affiche la confirmation, focus sur « Annuler »", async () => {
			await startAndChange();
			const confirm = screen.getByRole("alertdialog");
			expect(confirm.textContent).toContain("Retirer l'expédition en cours");
			expect(document.activeElement?.textContent).toContain("Annuler");
		});

		test("« Annuler » ne change rien", async () => {
			const user = await startAndChange();
			await user.click(screen.getByRole("button", { name: "Annuler" }));
			expect(screen.queryByRole("alertdialog")).toBeNull();
			expect(localStorage.getItem("ownedExpansions")).toBeNull();
			expect(results()).not.toBeNull();
		});

		test("« Retirer et appliquer » retire l'expédition", async () => {
			const user = await startAndChange();
			await user.click(
				screen.getByRole("button", { name: "Retirer et appliquer" }),
			);
			expect(stored("ownedExpansions")).toEqual(["Aeon's End"]);
			expect(results()).toBeNull();
		});
	});
});
