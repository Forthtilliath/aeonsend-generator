/**
 * Contrôle de sécurité du build (dist/), lancé après `bun run build` par
 * `bun run check:dist` et par la CI :
 * - index.html sans script, style ni gestionnaire d'événement en ligne, que la
 *   CSP (script-src et style-src 'self') bloquerait ;
 * - aucune adresse externe dans les fichiers servis, hormis celles, connues,
 *   qui ne chargent rien (espaces de noms XML, liens des messages d'erreur).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const TEXT_FILES = /\.(?:html|js|css|webmanifest|json|txt)$/;
/** Adresses présentes dans les bibliothèques, jamais chargées par le site. */
const ALLOWED_URLS = [
	/^http:\/\/www\.w3\.org\//,
	/^https:\/\/react\.dev\/errors\//,
	/^https:\/\/bit\.ly\/wb-precache/,
	// Liens « … sur le wiki » des fiches (utils/wiki.ts) : ouverts par un clic,
	// dans un nouvel onglet (noopener noreferrer), ils ne chargent rien.
	/^https:\/\/aeonsend\.wiki\.gg\/wiki\/$/,
];

const problems: string[] = [];

if (!existsSync(join(DIST, "index.html"))) {
	console.error("dist/index.html absent : lancer `bun run build` d'abord.");
	process.exit(1);
}

const html = readFileSync(join(DIST, "index.html"), "utf8");
for (const tag of html.match(/<script\b[^>]*>/g) ?? []) {
	if (!/\bsrc=/.test(tag)) problems.push(`index.html : script en ligne ${tag}`);
}
if (/<style\b/.test(html))
	problems.push("index.html : balise <style> en ligne");
if (/\sstyle=/.test(html))
	problems.push("index.html : attribut style en ligne");
const handler = /\son[a-z]+=/i.exec(html);
if (handler)
	problems.push(`index.html : gestionnaire en ligne « ${handler[0].trim()} »`);

const files = readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter(
	(file) => TEXT_FILES.test(file),
);
for (const file of files) {
	const content = readFileSync(join(DIST, file), "utf8");
	for (const [url] of content.matchAll(/https?:\/\/[^\s"'`)<>\\]+/g)) {
		if (!ALLOWED_URLS.some((allowed) => allowed.test(url))) {
			problems.push(`${file} : adresse externe ${url}`);
		}
	}
}

if (problems.length > 0) {
	console.error(`Build refusé :\n- ${problems.join("\n- ")}`);
	process.exit(1);
}
console.log(`dist/ : ${files.length} fichiers contrôlés, rien à signaler.`);
