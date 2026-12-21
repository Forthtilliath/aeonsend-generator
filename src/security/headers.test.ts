import { describe, expect, test } from "bun:test";

// Garde-fou : une modification de vercel.json ne doit pas affaiblir les
// en-têtes de sécurité sans que les tests le signalent.

interface HeaderRule {
	source: string;
	headers: { key: string; value: string }[];
}
interface VercelConfig {
	ignoreCommand?: string;
	installCommand?: string;
	headers: HeaderRule[];
}

const config: VercelConfig = await Bun.file(
	new URL("../../vercel.json", import.meta.url),
).json();

const globalRule = config.headers.find((rule) => rule.source === "/(.*)");
const header = (key: string): string | undefined =>
	globalRule?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())
		?.value;

/** Directives de la CSP : nom → sources. */
const csp = new Map(
	(header("Content-Security-Policy") ?? "")
		.split(";")
		.map((part) => part.trim().split(/\s+/))
		.filter(([name]) => name)
		.map(([name = "", ...sources]) => [name, sources]),
);

describe("en-têtes de sécurité (vercel.json)", () => {
	test("s'appliquent à toutes les pages", () => {
		expect(globalRule).toBeDefined();
	});

	test("CSP stricte : rien que le site lui-même", () => {
		expect(csp.get("default-src")).toEqual(["'self'"]);
		expect(csp.get("script-src")).toEqual(["'self'"]);
		expect(csp.get("style-src")).toEqual(["'self'"]);
		expect(csp.get("connect-src")).toEqual(["'self'"]);
		expect(csp.get("object-src")).toEqual(["'none'"]);
		expect(csp.get("base-uri")).toEqual(["'self'"]);
		expect(csp.get("form-action")).toEqual(["'none'"]);
		expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
	});

	// Seule la politique « default » (src/security/trustedTypes.ts) est permise.
	test("Trusted Types imposés, une seule politique", () => {
		expect(csp.get("require-trusted-types-for")).toEqual(["'script'"]);
		expect(csp.get("trusted-types")).toEqual(["default"]);
	});

	test("CSP sans source dangereuse", () => {
		const sources = [...csp.values()].flat();
		for (const source of sources) {
			expect(source).not.toMatch(/^'unsafe-|^\*$|^https?:$|^http:\/\//);
		}
	});

	test("autres en-têtes", () => {
		expect(header("X-Content-Type-Options")).toBe("nosniff");
		expect(header("Referrer-Policy")).toBe("no-referrer");
		expect(header("Cross-Origin-Opener-Policy")).toBe("same-origin");
		expect(header("Cross-Origin-Resource-Policy")).toBe("same-origin");
		expect(header("Permissions-Policy")).toContain("camera=()");
		expect(header("Permissions-Policy")).toContain("microphone=()");
		expect(header("Permissions-Policy")).toContain("geolocation=()");
	});

	test("HSTS d'au moins un an, sous-domaines compris", () => {
		const hsts = header("Strict-Transport-Security") ?? "";
		const maxAge = Number(/max-age=(\d+)/.exec(hsts)?.[1] ?? 0);
		expect(maxAge).toBeGreaterThanOrEqual(31_536_000);
		expect(hsts).toContain("includeSubDomains");
	});

	test("le service worker n'est jamais mis en cache par le navigateur", () => {
		const rule = config.headers.find((r) => r.source === "/sw.js");
		expect(rule?.headers).toContainEqual({
			key: "Cache-Control",
			value: "no-cache",
		});
	});

	// Comparer au seul commit précédent sauterait le déploiement d'une PR dont
	// le dernier commit ne touche qu'un .md (correctifs compris).
	// Le cache de build de Vercel restaure le node_modules du déploiement
	// précédent, et bun install ne le répare pas toujours (copie imbriquée de
	// magic-string manquante le 2026-12-21) : l'installation repart de zéro.
	test("l'installation ignore le node_modules du cache", () => {
		expect(config.installCommand).toBe(
			"rm -rf node_modules && bun install --frozen-lockfile",
		);
	});

	// Le code de retour de la commande, lui, est vérifié en CI dans les
	// conditions de Vercel (scripts/check-vercel-ignore.sh).
	test("le build n'est sauté qu'au regard du dernier déploiement", async () => {
		expect(config.ignoreCommand).toBe("sh scripts/vercel-ignore.sh");
		const script = await Bun.file(
			new URL("../../scripts/vercel-ignore.sh", import.meta.url),
		).text();
		expect(script).toContain("$VERCEL_GIT_PREVIOUS_SHA");
		expect(script).not.toContain("HEAD^");
	});
});
