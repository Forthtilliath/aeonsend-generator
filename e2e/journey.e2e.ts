import { readFile } from "node:fs/promises";
import { battles, expect, firstBattle, generateButton, test } from "./fixtures";

const marketCards = (battle: ReturnType<typeof firstBattle>) =>
	battle.getByRole("button", { name: /: voir la carte$/ });

test("parcours complet : générer, relancer, retirer, réinitialiser, exporter, recharger, régénérer", async ({
	page,
}) => {
	await page.goto("/");

	// Réglages : 3 joueurs, la carte relancée s'ajoute au lieu de remplacer.
	const players = page.getByRole("group", { name: "Nombre de joueurs" });
	await players.getByRole("button", { name: "3" }).click();
	const replace = page.getByRole("switch", {
		name: /La carte relancée remplace l'ancienne/,
	});
	// Case à cocher masquée visuellement : on clique sur son libellé.
	await page.getByText("La carte relancée remplace l'ancienne").click();
	await expect(replace).not.toBeChecked();

	await generateButton(page).click();
	const battle = firstBattle(page);
	await expect(marketCards(battle)).toHaveCount(9);
	// Pas à pas : la suite reste cachée jusqu'à la victoire.
	await expect(battles(page)).toHaveCount(1);
	await expect(page.getByText(/Il se révélera quand/)).toBeVisible();
	await battle.getByRole("button", { name: "Victoire" }).click();
	await expect(battles(page)).toHaveCount(2);
	await battle.getByRole("button", { name: "Victoire" }).click();
	await expect(battles(page)).toHaveCount(1);

	// Relance : la nouvelle carte s'ajoute, une carte est en trop.
	await battle
		.getByRole("button", { name: /^Relancer / })
		.first()
		.click();
	await expect(marketCards(battle)).toHaveCount(10);
	await expect(battle.getByText("1 relance de carte")).toBeVisible();

	// Retrait de la carte en trop, annulé puis refait.
	const remove = battle.getByRole("button", { name: /^Retirer / });
	await expect(remove.first()).toBeVisible();
	await remove.first().click();
	await expect(marketCards(battle)).toHaveCount(9);
	await page.getByRole("button", { name: "Annuler" }).click();
	await expect(marketCards(battle)).toHaveCount(10);
	await remove.first().click();
	await expect(marketCards(battle)).toHaveCount(9);
	await page.getByRole("button", { name: "Masquer" }).click();
	await expect(battle.getByRole("button", { name: /^Retirer / })).toHaveCount(
		0,
	);

	// Réinitialisation : un nouveau marché, plus de réinitialisation possible.
	const before = await marketCards(battle).allTextContents();
	await battle.getByRole("button", { name: "Réinitialiser (1)" }).click();
	await expect(
		battle.getByRole("button", { name: "Réinitialiser (0)" }),
	).toBeDisabled();
	await expect(marketCards(battle)).toHaveCount(9);
	expect(await marketCards(battle).allTextContents()).not.toEqual(before);

	// Export : le fichier reprend l'expédition affichée.
	const cardLabels = await marketCards(battle).evaluateAll((buttons) =>
		buttons.map((b) =>
			(b.getAttribute("aria-label") ?? "").replace(/ : voir la carte$/, ""),
		),
	);
	const downloadPromise = page.waitForEvent("download");
	await page.getByRole("button", { name: "Télécharger en TXT" }).click();
	const download = await downloadPromise;
	expect(download.suggestedFilename()).toMatch(
		/^aeons-end-campagne-\d{8}-\d{4}\.txt$/,
	);
	const text = await readFile(await download.path(), "utf8");
	expect(text).toMatch(/^AEON'S END - CAMPAGNE DE 4 AFFRONTEMENTS\n/);
	expect(text).toContain("3 joueurs");
	for (const name of cardLabels) expect(text).toContain(`  - ${name} - `);

	// Rechargement : les réglages et l'expédition (marché, compteurs) restent.
	await page.reload();
	await expect(
		page
			.getByRole("group", { name: "Nombre de joueurs" })
			.getByRole("button", { name: "3" }),
	).toHaveAttribute("aria-pressed", "true");
	await expect(
		page.getByRole("switch", { name: /La carte relancée remplace l'ancienne/ }),
	).not.toBeChecked();
	const reloaded = firstBattle(page);
	await expect(marketCards(reloaded)).toHaveCount(9);
	expect(
		await marketCards(reloaded).evaluateAll((buttons) =>
			buttons.map((b) =>
				(b.getAttribute("aria-label") ?? "").replace(/ : voir la carte$/, ""),
			),
		),
	).toEqual(cardLabels);
	await expect(
		reloaded.getByRole("button", { name: "Réinitialiser (0)" }),
	).toBeDisabled();
	await expect(reloaded.getByText("1 relance de carte")).toBeVisible();

	// Nouveau tirage : confirmation, puis une autre expédition.
	await generateButton(page).click();
	await page.getByRole("button", { name: "Générer à nouveau" }).click();
	await expect(
		firstBattle(page).getByRole("button", { name: "Réinitialiser (1)" }),
	).toBeEnabled();
});

test("contenu des boîtes : une boîte choisie en bas de la liste s'affiche à l'écran", async ({
	page,
}) => {
	await page.goto("/#/boites");
	// Tout en bas de la page, puis la dernière boîte de la liste.
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	const box = page.getByRole("button", { name: "Forth – Les Aventuriers" });
	await box.click();
	// Titre du détail entièrement dans la fenêtre, sans remonter la page.
	const title = page.locator("#box-detail-title");
	await expect(title).toHaveText("Forth – Les Aventuriers");
	await expect(title).toBeInViewport({ ratio: 1 });
});
