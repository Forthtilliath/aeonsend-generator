/**
 * Clés du localStorage, toutes au même endroit : la réinitialisation après une
 * erreur ([AppErrorBoundary](../components/AppErrorBoundary.tsx)) les efface
 * toutes, sans en oublier une ajoutée plus tard.
 */
export const STORAGE_KEYS = {
	setup: "setupConfig",
	ownedExpansions: "ownedExpansions",
	cardBans: "cardBans",
	includePromos: "includePromos",
	selectedMarket: "selectedMarket",
	customMarket: "customMarket",
	userMarketPresets: "userMarketPresets",
	expedition: "expedition",
	history: "expeditionHistory",
} as const;
