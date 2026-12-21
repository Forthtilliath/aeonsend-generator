/**
 * Préparation des tests (chargée par bunfig.toml avant chaque fichier) :
 * DOM simulé par happy-dom pour les tests de composants, et remplacement de
 * `import.meta.glob` (propre à Vite) dans les modules qui l'utilisent.
 */
import { dirname, resolve } from "node:path";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { plugin } from "bun";

// Injecté par Vite au build (`define`) : absent sous bun test.
(globalThis as { __APP_VERSION__?: string }).__APP_VERSION__ = "0.0.0-test";

/**
 * `import.meta.glob("dossier/*.jpg", { eager: true, query: "?url", ... })` :
 * remplacé par l'objet que Vite produirait, chemin relatif → URL du fichier.
 */
const GLOB_CALL =
	/import\.meta\.glob(?:<[^>]*>)?\(\s*"([^"]+)"\s*,\s*\{[^}]*\}\s*,?\s*\)/g;

const expandGlob = (moduleDir: string, pattern: string): string => {
	const slash = pattern.lastIndexOf("/");
	const folder = pattern.slice(0, slash);
	const files = new Bun.Glob(pattern.slice(slash + 1)).scanSync({
		cwd: resolve(moduleDir, folder),
	});
	const entries = [...files]
		.sort()
		.map((file) => [`${folder}/${file}`, `/assets/${file}`]);
	return JSON.stringify(Object.fromEntries(entries));
};

plugin({
	name: "vite-import-meta-glob",
	setup(build) {
		build.onLoad(
			{ filter: /[\\/]src[\\/]data[\\/]artwork\.ts$/ },
			async (args) => {
				const source = await Bun.file(args.path).text();
				const moduleDir = dirname(args.path);
				return {
					loader: "ts",
					contents: source.replace(GLOB_CALL, (_, pattern: string) =>
						expandGlob(moduleDir, pattern),
					),
				};
			},
		);
	},
});

GlobalRegistrator.register({ url: "http://localhost/" });

// Importé après l'enregistrement du DOM : la bibliothèque en a besoin dès son chargement.
const { cleanup } = await import("@testing-library/react");
const { afterEach } = await import("bun:test");

afterEach(() => {
	cleanup();
	localStorage.clear();
	document.documentElement.removeAttribute("style");
});
