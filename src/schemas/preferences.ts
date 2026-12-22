import { z } from "zod/mini";
import { ALL_CARDS } from "../utils/cardBans";
import type { STORAGE_KEYS } from "../utils/storageKeys";
import {
	cardBansSchema,
	includePromosSchema,
	marketConfigSchema,
	ownedExpansionsSchema,
	selectedMarketSchema,
	setupConfigSchema,
	userPresetsSchema,
} from "./storage";

// Réglages joints au fichier de sauvegarde, pour les retrouver sur un autre
// appareil. Chaque réglage reprend le schéma de sa relecture sur l'appareil.

const knownCardIds = ALL_CARDS.map((card) => card.id) as [string, ...string[]];

/**
 * Cartes bannies, version import : un id inconnu fait refuser le fichier, au
 * lieu d'être oublié en silence comme à la relecture sur l'appareil.
 */
const importedCardBansSchema = z.object({
	banned: z.array(z.enum(knownCardIds)).check(
		z.maxLength(knownCardIds.length),
		z.refine(
			(ids) => new Set(ids).size === ids.length,
			"Carte bannie en double",
		),
	),
});

/** Réglages enregistrés, par clé du localStorage, avec leur schéma de relecture. */
export const PREFERENCE_SCHEMAS = {
	setup: setupConfigSchema,
	ownedExpansions: ownedExpansionsSchema,
	cardBans: cardBansSchema,
	includePromos: includePromosSchema,
	selectedMarket: selectedMarketSchema,
	customMarket: marketConfigSchema,
	userMarketPresets: userPresetsSchema,
} satisfies Partial<Record<keyof typeof STORAGE_KEYS, z.ZodMiniType>>;

export type PreferenceKey = keyof typeof PREFERENCE_SCHEMAS;

export const PREFERENCE_KEYS = Object.keys(
	PREFERENCE_SCHEMAS,
) as PreferenceKey[];

/**
 * Réglages d'un fichier importé : tous facultatifs (seuls ceux réglés sur
 * l'appareil d'origine sont exportés), clés inconnues supprimées.
 */
export const preferencesSchema = z.object({
	setup: z.optional(setupConfigSchema),
	ownedExpansions: z.optional(ownedExpansionsSchema),
	cardBans: z.optional(importedCardBansSchema),
	includePromos: z.optional(includePromosSchema),
	selectedMarket: z.optional(selectedMarketSchema),
	customMarket: z.optional(marketConfigSchema),
	userMarketPresets: z.optional(userPresetsSchema),
});

export type Preferences = z.infer<typeof preferencesSchema>;
