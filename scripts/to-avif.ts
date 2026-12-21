/**
 * Convertit en AVIF les images de src/assets (plateaux, brèches, Némésis,
 * tuiles de mage) : un tiers plus légères que les JPEG d'origine (15,1 → 9,8 Mo),
 * à qualité visuelle égale (texte des plateaux compris). Chaque JPEG, PNG ou WebP trouvé
 * est remplacé par un .avif du même nom ; un fichier déjà en AVIF est laissé.
 *
 *   bun run images                 tous les dossiers
 *   bun run images nemeses mages   seulement ces dossiers
 *
 * Lancé à la fin de scripts/nemesis-art.ps1 et scripts/breach-tiles.ps1 ; à
 * lancer à la main après avoir déposé un scan de plateau.
 */
import { readdirSync, statSync, unlinkSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ASSETS = fileURLToPath(new URL("../src/assets", import.meta.url));
const FOLDERS = ["mages", "breaches", "nemeses", "mage-tiles"];
const SOURCES = new Set([".jpg", ".jpeg", ".png", ".webp"]);
/** Qualité AVIF : petit texte des plateaux encore net (vérifié à l'œil). */
const QUALITY = 60;
/** Garde-fou : aucune image du projet n'approche cette taille. */
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_SIDE = 4096;

const requested = process.argv.slice(2);
const unknown = requested.filter((folder) => !FOLDERS.includes(folder));
if (unknown.length > 0) {
	throw new Error(
		`Dossier inconnu : ${unknown.join(", ")} (attendu : ${FOLDERS.join(", ")})`,
	);
}

let converted = 0;
let before = 0;
let after = 0;
for (const folder of requested.length > 0 ? requested : FOLDERS) {
	const dir = join(ASSETS, folder);
	for (const name of readdirSync(dir)) {
		if (!SOURCES.has(extname(name).toLowerCase())) continue;
		const source = join(dir, name);
		const size = statSync(source).size;
		if (size > MAX_BYTES)
			throw new Error(`${name} : fichier trop lourd (${size} octets)`);
		// sharp lit l'en-tête : un fichier qui n'est pas une image est refusé ici.
		const { width = 0, height = 0, format } = await sharp(source).metadata();
		if (!width || !height || width > MAX_SIDE || height > MAX_SIDE) {
			throw new Error(
				`${name} : dimensions inattendues (${width} × ${height}, ${format})`,
			);
		}
		const target = join(dir, `${name.slice(0, -extname(name).length)}.avif`);
		const info = await sharp(source)
			.avif({ quality: QUALITY, effort: 6 })
			.toFile(target);
		unlinkSync(source);
		converted++;
		before += size;
		after += info.size;
		console.log(
			`${relative(ASSETS, target)} : ${Math.round(size / 1024)} → ${Math.round(info.size / 1024)} ko`,
		);
	}
}

console.log(
	converted === 0
		? "Aucune image à convertir."
		: `${converted} image(s) : ${(before / 1048576).toFixed(1)} → ${(after / 1048576).toFixed(1)} Mo`,
);
