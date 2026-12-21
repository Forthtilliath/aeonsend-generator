/**
 * Trusted Types (CSP `require-trusted-types-for 'script'`) : le navigateur
 * refuse toute chaîne passée à un « sink » dangereux (innerHTML, src d'un
 * script, enregistrement d'un service worker…) sauf si elle passe par une
 * politique déclarée.
 *
 * L'app n'injecte aucun HTML. Seul vite-plugin-pwa passe une simple chaîne à
 * `navigator.serviceWorker.register()` : la politique `default` (seule
 * autorisée par la CSP, directive `trusted-types default`) laisse passer cette
 * URL-là et rien d'autre. Pas de `createHTML` ni de `createScript` : tout HTML
 * ou script construit à partir d'une chaîne reste bloqué.
 */

/** URL du service worker généré par vite-plugin-pwa (base fournie par Vite). */
export const SERVICE_WORKER_URL = `${import.meta.env.BASE_URL ?? "/"}sw.js`;

/**
 * Règle de la politique : l'URL du service worker passe telle quelle, toute
 * autre URL de script est refusée (`null` : le navigateur bloque et signale la
 * violation de CSP).
 */
export const allowScriptUrl = (url: string): string | null =>
	url === SERVICE_WORKER_URL ? url : null;

interface TrustedTypePolicyFactory {
	createPolicy(
		name: string,
		rules: { createScriptURL: (url: string) => string | null },
	): unknown;
}

/** Déclare la politique `default`, si le navigateur gère Trusted Types. */
export const installTrustedTypesPolicy = (
	factory: TrustedTypePolicyFactory | undefined = (
		globalThis as { trustedTypes?: TrustedTypePolicyFactory }
	).trustedTypes,
): void => {
	factory?.createPolicy("default", { createScriptURL: allowScriptUrl });
};
