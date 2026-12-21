import { expect, GALLERY_URL, settle, test } from "./fixtures";

/** Cartes dont le texte ne tient pas, même réduit à 70 %. */
const overflowing = (page: import("@playwright/test").Page, selector: string) =>
	page
		.locator(`${selector}:has(.game-card__text[data-overflow])`)
		.evaluateAll((elements) =>
			elements.map((el) => el.getAttribute("data-card") ?? "?"),
		);

/**
 * Toutes les cartes (marché et mages), petites et agrandies, dans les mêmes
 * conteneurs que l'app. Contrôle à relancer après chaque saisie de cartes.
 */
test("aucun texte de carte agrandie ne déborde", async ({ page }, testInfo) => {
	test.setTimeout(120_000);
	await page.goto(GALLERY_URL);
	const cards = page.locator("[data-card]");
	await expect(cards.first()).toBeVisible();
	// Polices chargées : `useFitText` refait alors son calcul.
	await settle(page);
	// 414 cartes du marché et plus de 500 cartes de mages, petites et agrandies.
	expect(await cards.count()).toBeGreaterThan(1300);

	// Carte agrandie : c'est là qu'on lit, le texte doit tenir en entier.
	const large = await overflowing(page, "[data-card].game-card--large");
	expect(
		large,
		`${large.length} carte(s) agrandie(s) au texte trop long`,
	).toEqual([]);

	// Petite carte : un texte trop long y est coupé en fondu (lisible en entier
	// une fois agrandie). Relevé pour information, sans faire échouer le test.
	const small = await overflowing(page, "[data-card]:not(.game-card--large)");
	testInfo.annotations.push({
		type: "aperçus coupés",
		description: `${small.length} petite(s) carte(s) coupée(s) en fondu`,
	});
});
