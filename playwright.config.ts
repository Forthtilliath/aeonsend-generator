import { defineConfig } from "@playwright/test";

/**
 * Tests visuels et de bout en bout (Chromium seul), lancés par `bun run test:e2e`.
 * - L'app est testée sur son build, servi par `vite preview` avec les en-têtes
 *   de production (CSP comprise, cf. vite.config.ts) et son service worker.
 * - La galerie des cartes (gallery.html) n'existe qu'en développement : elle
 *   est servie par `vite` sur un second port.
 * Captures de référence : e2e/__screenshots__, une série par système (suffixe
 * `-win32`, `-linux`). Après un changement visuel voulu : `bun run test:e2e
 * --update-snapshots` en local (Windows), et le workflow manuel « Captures
 * Linux » (.gitea/workflows/captures-linux.yml) pour celles de la CI.
 * En CI (runner Gitea du NAS, Alpine) : le Chromium d'Alpine
 * (PLAYWRIGHT_CHROMIUM_EXECUTABLE), celui de Playwright ne tournant pas sous
 * musl ; un seul worker (conteneur limité à 1 Go) ; build déjà fait par une
 * étape précédente.
 */
const PREVIEW_URL = "http://localhost:4173";
const DEV_URL = "http://localhost:5174";
const CI = !!process.env.CI;
const CHROMIUM_PATH = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
	testDir: "e2e",
	// Suffixe propre à Playwright : `bun test` ignore ces fichiers.
	testMatch: "**/*.e2e.ts",
	fullyParallel: true,
	workers: CI ? 1 : undefined,
	forbidOnly: CI,
	reporter: CI ? "line" : [["list"], ["html", { open: "never" }]],
	snapshotPathTemplate:
		"e2e/__screenshots__/{testFileName}/{arg}-{projectName}-{platform}{ext}",
	expect: {
		toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" },
	},
	use: {
		baseURL: PREVIEW_URL,
		reducedMotion: "reduce",
		colorScheme: "dark",
		locale: "fr-FR",
		timezoneId: "Europe/Paris",
		// Le service worker garderait d'anciennes versions en cache entre deux
		// tests : seul le test hors ligne l'active.
		serviceWorkers: "block",
		trace: "retain-on-failure",
		launchOptions: CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {},
	},
	projects: [
		{
			name: "mobile",
			use: {
				browserName: "chromium",
				viewport: { width: 360, height: 780 },
				isMobile: true,
				hasTouch: true,
			},
		},
		{
			name: "desktop",
			use: { browserName: "chromium", viewport: { width: 1280, height: 800 } },
		},
	],
	webServer: [
		{
			command: `${CI ? "" : "bun run build && "}bun run preview --port 4173 --strictPort`,
			url: PREVIEW_URL,
			reuseExistingServer: !CI,
			timeout: 180_000,
		},
		{
			// --bypass-lock : Vite refuse sinon de démarrer si un `bun run dev`
			// tourne déjà (port 5173) pour ce projet.
			command: "bun run dev --port 5174 --strictPort --bypass-lock",
			url: `${DEV_URL}/gallery.html`,
			reuseExistingServer: !CI,
			timeout: 60_000,
		},
	],
});
