/**
 * Remplace des propriétés de `navigator` (canShare, share…) le temps d'un
 * test ; `undefined` les fait disparaître. Restent modifiables ensuite.
 */
export const setNavigator = (props: Record<string, unknown>): void => {
	for (const [key, value] of Object.entries(props)) {
		Object.defineProperty(navigator, key, {
			value,
			configurable: true,
			writable: true,
		});
	}
};
