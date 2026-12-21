import { expect, firstBattle, generateButton, test } from "./fixtures";

// Le service worker (bloqué dans les autres tests) met l'app en cache.
test.use({
	serviceWorkers: "allow",
	// Hors ligne, les images jamais vues ne sont pas en cache : leur échec est attendu.
	allowedError: /Failed to load resource|ERR_INTERNET_DISCONNECTED/,
});

test("PWA hors ligne : l'app s'affiche et génère sans réseau", async ({
	page,
	context,
}) => {
	await page.goto("/");
	// Service worker installé et aux commandes de la page.
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
	});
	await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

	await context.setOffline(true);
	await page.reload();
	await expect(generateButton(page)).toBeVisible();
	await generateButton(page).click();
	await expect(
		firstBattle(page).getByRole("button", { name: /: voir la carte$/ }),
	).toHaveCount(9);
});
