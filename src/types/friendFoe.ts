import type { Tuple } from "./helpers";
import type { Expansion } from "./index";

/** Ami (aide les joueurs) ou ennemi (aide la némésis), apparus avec Le Commencement. */
export type FriendFoeKind = "friend" | "foe";

/** Carte d'un ami ou d'un ennemi : de son paquet, ou mise de côté par son plateau. */
export interface FriendFoeCard {
	name: string;
	/** Nom anglais, pour retrouver la carte sur le wiki (absent pour une création). */
	nameEn?: string;
	/** Texte de la carte (même syntaxe que `Card.description`), s'il est saisi. */
	description?: string;
}

/**
 * Plateau d'un ami ou d'un ennemi. Ni l'un ni l'autre n'a de points de vie :
 * ils ne subissent pas de dégâts. À son tour (sa propre carte d'ordre du tour),
 * on résout la carte révélée de son paquet ; sa capacité se déclenche dès qu'il
 * a assez de charges.
 */
export interface FriendFoe {
	/** Identifiant stable (slug du nom anglais ; « forth-… » pour une création). */
	id: string;
	kind: FriendFoeKind;
	name: string;
	/**
	 * Nom anglais complet du plateau, pour retrouver sa page sur le wiki
	 * (absent pour une création).
	 */
	nameEn?: string;
	/** Titre d'un ami (« le Forgeron ») ; un ennemi n'en a pas. */
	title?: string;
	abilityTitle: string;
	abilityCharge: number;
	/** Même syntaxe que `Card.description` (cf. utils/cardText.ts). */
	abilityDescription: string;
	/** Mise en place propre au plateau. */
	setup?: string;
	/** Règle propre au plateau, valable toute la partie. */
	rule?: string;
	/** Paquet de 4 cartes Attaque, mélangé à la mise en place. */
	deck: Tuple<FriendFoeCard, 4>;
	/** Cartes propres mises de côté à la mise en place (Larves, Chocs…). */
	extraCards?: FriendFoeCard[];
	/**
	 * Boîte sortie en VF, mais textes traduits du wiki anglais en attendant le
	 * texte officiel (pour les boîtes US, la traduction maison va de soi).
	 */
	houseTranslation?: true;
	expansion: Expansion;
}
