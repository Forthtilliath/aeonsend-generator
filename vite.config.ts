import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

interface VercelConfig {
	headers: { source: string; headers: { key: string; value: string }[] }[];
}

/**
 * En-têtes de sécurité de la production (CSP comprise), lus dans vercel.json :
 * `vite preview` les sert aussi, et les tests Playwright les vérifient en vrai
 * navigateur.
 */
const productionHeaders = (): Record<string, string> => {
	const config = JSON.parse(
		readFileSync(new URL("./vercel.json", import.meta.url), "utf8"),
	) as VercelConfig;
	const rule = config.headers.find((entry) => entry.source === "/(.*)");
	if (!rule)
		throw new Error("vercel.json : règle d'en-têtes « /(.*) » absente");
	return Object.fromEntries(rule.headers.map(({ key, value }) => [key, value]));
};

const { version } = JSON.parse(
	readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as { version: string };

// https://vite.dev/config/
export default defineConfig({
	// Numéro de version affiché en bas de page (voir CHANGELOG.md).
	define: { __APP_VERSION__: JSON.stringify(version) },
	preview: { headers: productionHeaders() },
	build: {
		rolldownOptions: {
			output: {
				// React et les autres dépendances changent rarement : à part, leurs
				// fichiers gardent le même nom haché d'un déploiement à l'autre et
				// restent en cache quand seul le code de l'app change.
				codeSplitting: {
					groups: [
						{
							name: "react",
							test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
							priority: 2,
						},
						// JS seulement : le CSS des polices (@fontsource) reste dans la
						// feuille principale, sans requête de plus au démarrage.
						{
							name: "vendor",
							test: /[\\/]node_modules[\\/].+\.[cm]?js$/,
							priority: 1,
						},
						// Données du jeu (cartes, mages, Némésis, boîtes) : elles changent
						// à chaque saisie, le code de l'app à chaque fonctionnalité. À
						// part, l'un reste en cache quand seul l'autre change. Sauf les
						// cartes des mages et les tuiles de brèches, chargées avec la
						// fiche d'un mage : elles ne doivent pas rejoindre le démarrage.
						{
							name: "game-data",
							test: /[\\/]src[\\/]data[\\/](?!mageCards[\\/]|breachTiles)/,
							priority: 1,
						},
					],
				},
			},
		},
	},
	plugins: [
		tailwindcss(),
		react(),
		VitePWA({
			// Mise à jour proposée par un bandeau (PwaUpdatePrompt), jamais imposée :
			// un rechargement automatique tomberait en pleine partie.
			registerType: "prompt",
			injectRegister: false,
			includeAssets: ["apple-touch-icon.png", "favicon-32.png"],
			workbox: {
				// Première installation : contrôle la page tout de suite (hors ligne
				// dès la première visite). Les mises à jour, elles, attendent l'accord.
				clientsClaim: true,
				// Runtime Workbox intégré à sw.js : sinon il est chargé par
				// importScripts(), refusé par Trusted Types (CSP de vercel.json).
				inlineWorkboxRuntime: true,
				// Polices du thème mises en cache pour l'usage hors ligne.
				globPatterns: ["**/*.{js,css,html,woff2}"],
				// Images (plateaux, brèches, Némésis) : trop lourdes pour être
				// préchargées, gardées une fois vues pour rester visibles hors ligne.
				// Noms hachés par Vite : une image en cache ne change jamais.
				runtimeCaching: [
					{
						urlPattern: /\/assets\/[^/]+\.(?:jpe?g|png|webp|avif)$/,
						handler: "CacheFirst",
						options: {
							cacheName: "images",
							expiration: {
								maxEntries: 250,
								maxAgeSeconds: 60 * 60 * 24 * 90,
							},
							cacheableResponse: { statuses: [200] },
						},
					},
				],
			},
			manifest: {
				name: "Aeon's End - Générateur de rencontres",
				short_name: "Aeon's End",
				description:
					"Générateur d'expéditions et de marchés pour le jeu de société Aeon's End.",
				id: "/",
				start_url: "/",
				scope: "/",
				lang: "fr",
				display: "standalone",
				background_color: "#06070b",
				theme_color: "#06070b",
				icons: [
					{
						src: "icon-192.png",
						sizes: "192x192",
						type: "image/png",
						purpose: "any maskable",
					},
					{
						src: "icon-512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "any maskable",
					},
				],
			},
		}),
	],
});
