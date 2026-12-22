import type { BattleCount } from "../data/campaign";
import type { FriendFoe } from "./friendFoe";
import type { Tuple } from "./helpers";

export type { FriendFoe, FriendFoeCard, FriendFoeKind } from "./friendFoe";

/** Nom français quand la boîte est sortie en VF (Matagot), sinon nom anglais. */
export type Expansion =
	| "Aeon's End"
	| "Les Profondeurs"
	| "Les Sans-Noms"
	| "Guerre Éternelle"
	| "Le Vide"
	| "Ténèbres d'Ailleurs"
	| "Legacy"
	| "Secrets Enfouis"
	| "Une Ère Nouvelle"
	| "Rêves Brisés"
	| "De Vieux Souvenirs"
	| "À l'État Sauvage"
	| "Les Parias"
	| "Retour à Gravehold"
	| "Le Village du Sud"
	| "Legacy of Gravehold"
	| "The Ruins"
	| "Past and Future"
	| "Origins"
	| "Evolution"
	| "Le Commencement"
	| "The Caverns"
	| "The Abyss"
	| "Tales of Old Gravehold"
	| "Beyond the Breach"
	| "The Surface"
	| "The Returned"
	| "System Overload"
	| "The Cinderkeep"
	| "The Wastes"
	// Création de l'auteur de l'app (boîte non officielle, cf. CREATION_EXPANSIONS).
	| "Forth – Les Aventuriers"
	| "Inconnue";

export type CardKeywordId = "duo" | "echo" | "link";

export interface Card {
	id: string;
	name: string;
	/** Nom anglais, pour retrouver la carte sur le wiki (traductions maison). */
	nameEn?: string;
	/**
	 * Texte de la carte, dans la syntaxe des CSV nanDECK : `<br>` retour à la
	 * ligne, `(ou)`, `(hr)`, « 2 éthers » pour l'icône d'éther, `<b>`, et
	 * `<small><i>…</i></small>` pour un rappel de règle (cf. utils/cardText.ts).
	 */
	description: string;
	/**
	 * Mot-clé de sort affiché en tête du texte, avec son rappel de règle : le
	 * texte de la carte ne le répète pas (colonnes `adjacent` et `lien` des CSV).
	 * Duo : préparé sur deux brèches adjacentes. Aucune carte n'en a deux.
	 */
	keyword?: CardKeywordId;
	/** Coût d'achat, sans développer la carte : c'est lui qui sert au tirage du marché. */
	cost: number;
	/** Coût pour développer la carte (mécanique apparue avec Past and Future). */
	developCost?: number;
	/**
	 * Coût marqué d'un astérisque (« 6* », « 4* ») : une condition, décrite dans
	 * le texte de la carte, le réduit de 1 Ether. S'applique aux deux coûts.
	 */
	conditionalCost?: true;
	/**
	 * Carte qui ne sert qu'avec Xaxos : Paria à la place de Gravehold (Les
	 * Parias) : elle n'est pas tirée quand on joue avec Gravehold.
	 */
	requiresXaxos?: true;
	expansion: Expansion;
}

export type CardsByType = Record<"gems" | "relics" | "spells", Card[]>;

export interface Nemesis {
	/** Identifiant stable (slug du nom à l'ajout) : sert à l'expédition enregistrée. */
	id: string;
	name: string;
	/** Nom anglais, pour retrouver la némésis sur le wiki (traductions maison). */
	nameEn?: string;
	/** Article utilisé dans l'histoire (« le Masque Tordu »), absent pour un nom propre. */
	article?: "le" | "la";
	difficulty: number;
	description: string;
	lore: string;
	tier: Tier;
	/**
	 * Vie de départ. Absente quand la Némésis n'en a pas (« * » sur le wiki) :
	 * les coups visent ses gueules, ses sorcières ou ses serviteurs.
	 */
	hp?: number;
	expansion: Expansion;
}

export type Breach = "none" | "open" | "left" | "bottom" | "right" | "top";
export type PowerPhase =
	| "nemesesDraw"
	| "currentPlayerMain"
	| "anyPlayerMain"
	| "turnOrderDraw"
	| "currentPlayerMainOrIncantation"
	| "allyPlayerMain"
	| "allyPlayerCasting"
	| "currentPlayerEndDraw"
	| "currentPlayerCasting"
	| "currentPlayerTurn"
	| "turnOrderShuffle";

export interface Mage {
	id: string;
	name: string;
	/** Nom de la page du mage sur le wiki anglais (traductions maison). */
	nameEn?: string;
	title: string;
	breachs: [Breach, Breach, Breach, Breach];
	/** Absente quand le plateau n'en indique pas (mages des premières boîtes). */
	complexity?: number;
	abilityPhase: PowerPhase;
	abilityTitle: string;
	abilityDescription: string;
	abilityCharge: number;
	/** Main de départ, dans l'ordre du plateau. */
	startingHand?: StartingCard[];
	/** Pioche de départ, dans l'ordre du plateau. */
	startingDeck?: StartingCard[];
	/**
	 * Encadré du plateau, hors capacité : mise en place propre au mage (cartes
	 * placées dans la zone d'échange…) ou règle qui lui est propre.
	 */
	boardNote?: string;
	expansion: Expansion;
}

/** Carte de départ d'un mage, comme sur son plateau (« 2x Cristal »). */
export interface StartingCard {
	count: number;
	name: string;
}

/**
 * Type d'une carte propre à un mage : ceux du marché, plus les cartes hors
 * normes de certains mages (serviteurs de Quilius, cartes Capacité d'Ona,
 * trésors de Dezmodia et Tressa, améliorations de brèche de Stake).
 */
export type MageCardType =
	CardType | "minion" | "ability" | "treasure" | "upgrade";

/** Carte propre à un mage, hors marché : de départ ou d'un paquet mis de côté. */
export interface MageCard {
	name: string;
	/** Nom anglais, pour retrouver la carte sur le wiki (absent pour une création). */
	nameEn?: string;
	type: MageCardType;
	/** Absent pour les cartes sans coût imprimé (trésors, cartes Capacité). */
	cost?: number;
	/** Même syntaxe que `Card.description` (cf. utils/cardText.ts). */
	description: string;
	keyword?: CardKeywordId;
	/** Points de vie d'un serviteur. */
	life?: number;
	/** Exemplaires dans un paquet annexe, quand il y en a plusieurs. */
	count?: number;
}

/** Paquet mis de côté à la mise en place (améliorations, zone d'échange…). */
export interface MageDeck {
	name: string;
	/** Mise en place ou règle du paquet, en une ou deux phrases. */
	note?: string;
	cards: MageCard[];
}

export interface MageCards {
	/** Cartes de départ propres au mage (hors Cristal et Étincelle). */
	starters: MageCard[];
	decks?: MageDeck[];
	/**
	 * Boîte sortie en VF, mais textes traduits du wiki anglais en attendant le
	 * texte officiel (les noms des cartes de départ, eux, viennent du plateau).
	 */
	houseTranslation?: true;
}

export type CardType = "gem" | "relic" | "spell";
export type CardTypeMarket = CardType | "any";

type MarketConditionAny = {
	type: CardTypeMarket;
	operator: "any";
	cost: null;
	costMax?: never;
};

type MarketConditionComparison = {
	type: CardTypeMarket;
	operator: "<=" | ">=" | "=";
	cost: number;
	costMax?: never;
};

type MarketConditionRange = {
	type: CardTypeMarket;
	operator: "range";
	cost: number;
	costMax: number;
};

export type MarketCondition =
	MarketConditionAny | MarketConditionComparison | MarketConditionRange;

export interface SupplyCard extends Card {
	/** Type réel de la carte (un emplacement « Tout » reçoit le type tiré). */
	type: CardType;
	position: number;
	criteria: MarketCondition;
}

export type Tier = 1 | 2 | 3 | 4;

export interface Battle {
	number: number;
	tier: Tier;
	nemesis: Nemesis;
	/** Mages tirés pour cet affrontement (joueurs + mages en trop). */
	mages: Mage[];
	/** Ami et ennemi tirés, quand le réglage « Amis et ennemis » est actif. */
	friend?: FriendFoe;
	foe?: FriendFoe;
	supply: SupplyCard[];
	remainingResets: number;
	remainingRerolls: number;
	/** Issue saisie par les joueurs ; absente tant que l'affrontement n'est pas joué. */
	result?: BattleResult;
	/**
	 * Mages en surnombre : id de ceux retenus dans l'équipe (parmi `mages`, un
	 * par joueur au plus). Absent tant que personne n'est retenu.
	 */
	team?: string[];
}

export type BattleResult = "victory" | "defeat";

export interface Story {
	intro: string;
	/** Texte affiché avant l'affrontement d'index i + 1. */
	transitions: string[];
	epilogue: string;
}

export interface Expedition {
	/** Propre à chaque tirage : un nouveau tirage recrée l'affichage (animations). */
	id: string;
	battles: Battle[];
	/** Marché utilisé au tirage, réutilisé par les réinitialisations. */
	marketConfig: MarketCondition[];
	/** Choix fait au tirage, réutilisé par les relances et réinitialisations. */
	xaxosOutcast: boolean;
	numPlayers: number;
	story: Story;
	/**
	 * Campagne pas à pas : nombre d'affrontements révélés, les suivants restent
	 * cachés. Absent : tous sont visibles.
	 */
	revealedBattles?: number;
}

/** Réglages saisis par les joueurs avant le tirage. */
export interface SetupConfig {
	numPlayers: number;
	extraMages: number;
	battleCount: BattleCount;
	tier: Tier;
	marketResets: number;
	cardRerolls: number;
	removeExcess: boolean;
	/** Xaxos : Paria défend à la place de Gravehold (cartes `requiresXaxos` permises). */
	xaxosOutcast: boolean;
	/** Tire un ami et un ennemi par affrontement (module du Commencement). */
	friendsFoes: boolean;
	/** Campagne pas à pas : chaque affrontement se révèle après le précédent. */
	stepByStep: boolean;
}

export interface MarketTemplate {
	id: string;
	name: string;
	config: Tuple<MarketCondition, 9>;
}
