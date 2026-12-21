/**
 * Seuil de couverture global, lu dans le rapport lcov de `bun test --coverage`.
 * `coverageThreshold` de bunfig.toml s'applique fichier par fichier (et pas
 * avec le rapport lcov) : un composant couvert par les seuls tests Playwright
 * ferait tout échouer. Ici, c'est le total des lignes et des fonctions qui compte.
 * Usage : bun scripts/check-coverage.ts [chemin/vers/lcov.info]
 */

import { existsSync, readFileSync } from "node:fs";

/** Seuils : 2 points sous la couverture du 2026-12-21 (98,9 % et 92,4 %). */
const THRESHOLDS = { lines: 0.97, functions: 0.9 };

const path = process.argv[2] ?? "coverage/lcov.info";
if (!existsSync(path)) {
	console.error(`Rapport de couverture absent : ${path}`);
	process.exit(1);
}

const totals = { LF: 0, LH: 0, FNF: 0, FNH: 0 };
for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
	const match = /^(LF|LH|FNF|FNH):(\d+)$/.exec(line);
	if (match?.[1] && match[2]) {
		totals[match[1] as keyof typeof totals] += Number(match[2]);
	}
}

const ratio = (hit: number, found: number): number =>
	found === 0 ? 1 : hit / found;
const results = [
	{ name: "lignes", value: ratio(totals.LH, totals.LF), min: THRESHOLDS.lines },
	{
		name: "fonctions",
		value: ratio(totals.FNH, totals.FNF),
		min: THRESHOLDS.functions,
	},
];

const percent = (value: number): string => `${(value * 100).toFixed(1)} %`;
let failed = false;
for (const { name, value, min } of results) {
	const ok = value >= min;
	failed ||= !ok;
	console.log(
		`${ok ? "✓" : "✗"} ${name} : ${percent(value)} (seuil ${percent(min)})`,
	);
}
if (failed) {
	console.error("Couverture sous le seuil.");
	process.exit(1);
}
