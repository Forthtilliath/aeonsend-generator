import AxeBuilder from "@axe-core/playwright";
import {
	test as base,
	expect,
	type Locator,
	type Page,
} from "@playwright/test";

export { expect };

export const GALLERY_URL = "http://localhost:5174/gallery.html";

/** Graine du hasard : la même expédition à chaque lancement. */
const SEED = 20261221;

/**
 * Remplace `crypto.getRandomValues`, `crypto.randomUUID` et `Math.random` par
 * un générateur à graine (mulberry32). Le tirage de l'app passe par eux : il
 * devient reproductible, sans rien changer au code de l'app. Sérialisée par
 * Playwright : la fonction ne doit rien utiliser de l'extérieur.
 */
const seedRandom = (seed: number) => {
	let state = seed >>> 0;
	const next = (): number => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return (t ^ (t >>> 14)) >>> 0;
	};
	crypto.getRandomValues = <T extends ArrayBufferView | null>(array: T): T => {
		if (array) {
			const bytes = new Uint8Array(
				array.buffer,
				array.byteOffset,
				array.byteLength,
			);
			for (let i = 0; i < bytes.length; i++) bytes[i] = next() & 0xff;
		}
		return array;
	};
	const hex = (count: number) =>
		Array.from({ length: count }, () => (next() & 0xf).toString(16)).join("");
	crypto.randomUUID = () =>
		`${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}` as ReturnType<
			Crypto["randomUUID"]
		>;
	Math.random = () => next() / 2 ** 32;
};

/** Signale toute violation de CSP dans la console, relevée par le garde. */
const reportCspViolations = () => {
	document.addEventListener("securitypolicyviolation", (event) => {
		console.error(
			`CSP : ${event.violatedDirective} a bloqué ${event.blockedURI}`,
		);
	});
};

interface Options {
	/** Erreurs de console tolérées (ex. images absentes hors ligne). */
	allowedError: RegExp | undefined;
}

export const test = base.extend<Options & { guard: undefined }>({
	allowedError: [undefined, { option: true }],
	/**
	 * Pour chaque test : hasard figé, et échec sur toute erreur de console,
	 * exception non rattrapée ou violation de CSP pendant le parcours.
	 */
	guard: [
		async ({ page, allowedError }, use) => {
			const errors: string[] = [];
			page.on("console", (message) => {
				if (message.type() === "error") errors.push(message.text());
			});
			page.on("pageerror", (error) => errors.push(error.message));
			await page.addInitScript(seedRandom, SEED);
			await page.addInitScript(reportCspViolations);
			await use(undefined);
			expect(
				errors.filter((error) => !allowedError?.test(error)),
				"erreurs de console",
			).toEqual([]);
		},
		{ auto: true },
	],
});

/** Attend les polices et les images visibles, puis deux images d'affichage. */
export const settle = async (page: Page): Promise<void> => {
	await page.evaluate(async () => {
		await document.fonts.ready;
		await Promise.all(
			[...document.images].map((img) =>
				img.complete ? null : img.decode().catch(() => null),
			),
		);
		await new Promise((resolve) =>
			requestAnimationFrame(() => requestAnimationFrame(resolve)),
		);
	});
};

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * Boutons-cartes (carte du marché, carte ou tuile d'un mage) : leur nom court
 * commence par le nom affiché (« Cascade : voir la carte »). La règle « libellé
 * dans le nom » d'axe compterait tout le texte de la carte comme libellé : elle
 * ne s'applique pas à eux, et reste vérifiée partout ailleurs.
 */
const CARD_BUTTONS = [
	".game-card",
	".mage-card-thumb",
	'button[aria-label$=" : voir la fiche du mage"]',
];
const LABEL_IN_NAME = "label-content-name-mismatch";

const formatViolations = (
	violations: {
		id: string;
		impact?: string | null;
		nodes: { target: unknown[] }[];
	}[],
) =>
	violations.map(
		(v) =>
			`${v.id} (${v.impact}) : ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
	);

/** Aucune violation axe (WCAG 2.1 A et AA) sur la page affichée. */
export const expectAccessible = async (page: Page): Promise<void> => {
	const main = await new AxeBuilder({ page })
		.withTags(WCAG_TAGS)
		.disableRules([LABEL_IN_NAME])
		.analyze();
	let labels = new AxeBuilder({ page }).withRules([LABEL_IN_NAME]);
	for (const selector of CARD_BUTTONS) labels = labels.exclude(selector);
	const label = await labels.analyze();
	expect(
		formatViolations([...main.violations, ...label.violations]),
		"violations d'accessibilité",
	).toEqual([]);
};
/** Bouton principal de génération. */
export const generateButton = (page: Page): Locator =>
	page.getByRole("button", { name: /^Générer/ });

/** Affrontements affichés : régions nommées « Affrontement N · Palier P ». */
export const battles = (page: Page): Locator =>
	page.getByRole("region", { name: /^Affrontement \d/ });

/** Premier affrontement affiché. */
export const firstBattle = (page: Page): Locator => battles(page).first();

/** Valeurs enregistrées avant le chargement de l'app, à chaque navigation. */
export const presetStorage = async (
	page: Page,
	entries: Record<string, unknown>,
): Promise<void> => {
	await page.addInitScript((values) => {
		for (const [key, value] of Object.entries(values)) {
			localStorage.setItem(key, JSON.stringify(value));
		}
	}, entries);
};
