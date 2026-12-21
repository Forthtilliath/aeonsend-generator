/**
 * Contrôle externe des en-têtes de la production par Mozilla Observatory, à
 * lancer à la main après un déploiement qui change les en-têtes (vercel.json) :
 * `bun run observatory`. Échoue sous la note A+. Jamais en CI : l'analyse
 * dépend d'un service tiers et du déploiement en ligne, pas de la branche.
 * Détail : https://developer.mozilla.org/en-US/observatory/analyze?host=<hôte>
 */

const HOST = process.argv[2] ?? "aeonsend-generator.vercel.app";

interface ScanResult {
	grade: string | null;
	score: number | null;
	tests_passed: number;
	tests_quantity: number;
	error: string | null;
	details_url: string;
}

const response = await fetch(
	`https://observatory-api.mdn.mozilla.net/api/v2/scan?host=${encodeURIComponent(HOST)}`,
	{ method: "POST" },
);
if (!response.ok) {
	console.error(`Observatory : réponse HTTP ${response.status}`);
	process.exit(1);
}
const result = (await response.json()) as ScanResult;
if (result.error) {
	console.error(`Observatory : ${result.error}`);
	process.exit(1);
}

console.log(
	`${HOST} : note ${result.grade} (${result.score}/100), ${result.tests_passed}/${result.tests_quantity} tests réussis`,
);
console.log(result.details_url);
if (result.grade !== "A+") process.exit(1);
