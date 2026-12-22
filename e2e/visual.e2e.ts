import {
	expect,
	expectAccessible,
	firstBattle,
	generateButton,
	presetStorage,
	settle,
	test,
} from "./fixtures";

// Captures de référence de chaque écran, en mobile (360 px) et en ordinateur
// (1280 px), avec un contrôle d'accessibilité axe sur chacun.

test("accueil", async ({ page }) => {
	await page.goto("/");
	await settle(page);
	await expect(page).toHaveScreenshot("accueil.png");
	await expectAccessible(page);
});

for (const tab of ["Boîtes", "Cartes", "Marché"]) {
	test(`réglages : onglet ${tab}`, async ({ page }) => {
		await page.goto("/");
		await page.getByRole("button", { name: "Réglages" }).click();
		await page.getByRole("tab", { name: tab }).click();
		await settle(page);
		await expect(page).toHaveScreenshot(`reglages-${tab}.png`);
		await expectAccessible(page);
	});
}

test("contenu des boîtes, puis retour au générateur", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("link", { name: "Contenu des boîtes" }).click();
	await page.getByRole("button", { name: "Les Parias" }).click();
	await expect(page.locator("#box-detail-title")).toHaveText("Les Parias");
	await settle(page);
	await expect(page).toHaveScreenshot("contenu-des-boites.png", {
		fullPage: true,
	});
	await expectAccessible(page);

	await page.goBack();
	await expect(generateButton(page)).toBeVisible();
});

test("fiche d'une Némésis (contenu des boîtes)", async ({ page }) => {
	await page.goto("/#/boites");
	await page.getByRole("button", { name: "Legacy", exact: true }).click();
	await page
		.locator("#box-detail")
		.getByRole("button", { name: /^Deathmind/ })
		.click();
	const dialog = page.getByRole("dialog", { name: "Deathmind" });
	await settle(page);
	await expect(dialog).toHaveScreenshot("fiche-nemesis.png");
	await expectAccessible(page);
});

test("campagne de 4, puis carte du marché agrandie", async ({ page }) => {
	await page.goto("/");
	await generateButton(page).click();
	const battle = firstBattle(page);
	await battle.scrollIntoViewIfNeeded();
	await settle(page);
	await expect(battle).toHaveScreenshot("campagne-affrontement-1.png");
	await expectAccessible(page);

	await battle
		.getByRole("button", { name: /: voir la carte$/ })
		.first()
		.click();
	await expect(page.getByRole("dialog")).toBeVisible();
	await settle(page);
	await expect(page).toHaveScreenshot("carte-marche-agrandie.png");
	await expectAccessible(page);
});

test.describe("fiche de Qu (plateau et tuile Forme)", () => {
	// De Vieux Souvenirs, dont les deux mages sont tirés, et Legacy, boîte
	// autonome obligatoire mais sans mage.
	test.beforeEach(async ({ page }) => {
		await presetStorage(page, {
			ownedExpansions: ["Legacy", "De Vieux Souvenirs"],
			setupConfig: {
				numPlayers: 2,
				extraMages: 0,
				battleCount: 1,
				tier: 1,
				marketResets: 1,
				cardRerolls: 2,
				removeExcess: true,
				xaxosOutcast: false,
			},
		});
		await page.goto("/");
		await generateButton(page).click();
		await page
			.getByRole("button", {
				name: "Qu (De Vieux Souvenirs) : voir la fiche du mage",
			})
			.click();
		await expect(page.getByRole("dialog")).toBeVisible();
	});

	test("fiche et tuile Forme retournée", async ({ page }) => {
		const tile = page.getByRole("button", {
			name: /: retourner la tuile Forme$/,
		});
		await tile.scrollIntoViewIfNeeded();
		await settle(page);
		await expect(page).toHaveScreenshot("fiche-qu.png");
		await expectAccessible(page);

		await tile.click();
		await expect(tile).toHaveAttribute("aria-pressed", "true");
		await settle(page);
		await expect(page).toHaveScreenshot("fiche-qu-tuile-retournee.png");
	});

	test("brèche agrandie puis retournée", async ({ page }) => {
		const dialog = page.getByRole("dialog");
		const breaches = dialog.getByRole("button", {
			name: /(ouverte|fermée) : agrandir$/,
		});
		// Dernier emplacement : une brèche fermée, à deux faces.
		await breaches.nth(3).click();
		const zoom = dialog.locator("figure", {
			has: page.getByRole("button", { name: "Fermer la brèche agrandie" }),
		});
		await settle(page);
		await expect(zoom).toHaveScreenshot("breche-agrandie.png");
		await expectAccessible(page);

		await zoom.getByRole("button", { name: "Retourner la tuile" }).click();
		await settle(page);
		await expect(zoom).toHaveScreenshot("breche-retournee.png");
	});

	test("carte du mage agrandie", async ({ page }) => {
		const dialog = page.getByRole("dialog");
		await dialog
			.getByRole("button", { name: /\) : agrandir$/ })
			.first()
			.click();
		const zoom = dialog.locator(".mage-card-zoom");
		await zoom.scrollIntoViewIfNeeded();
		await settle(page);
		await expect(zoom).toHaveScreenshot("carte-mage-agrandie.png");
		await expectAccessible(page);
	});
});
