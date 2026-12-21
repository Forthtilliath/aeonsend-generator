import type { FriendFoe } from "../../types";
import { card } from "./helpers";

// Amis et ennemis de la vague 8 (Le Commencement, The Caverns, The Abyss),
// d'après https://aeonsend.wiki.gg/wiki/Friends_and_Foes (vérifié le
// 2026-12-21). Le Commencement est sorti en VF : textes et noms traduits du
// wiki en attendant ceux des plateaux français (`houseTranslation`).
// Rangés par boîte (ordre de EXPANSION_WAVES) : un test vérifie cet ordre.

export const friends: FriendFoe[] = [
	// Le Commencement
	{
		id: "adelheim-the-blacksmith",
		kind: "friend",
		name: "Adelheim",
		nameEn: "Adelheim, the Blacksmith",
		title: "le Forgeron",
		abilityTitle: "Récupérer la ferraille",
		abilityCharge: 4,
		abilityDescription:
			"Chaque joueur peut reprendre en main jusqu'à 3 cartes de coût 0 de sa défausse.",
		setup:
			"Placez les Cristaux forgés et les Étincelles forgées au-dessus du plateau.",
		deck: [
			card("Amplifier", "Amplify"),
			card("Fournaise ardente", "Blazing Furnace"),
			card("Polir", "Burnish"),
			card("Acier poli", "Polished Steel"),
		],
		extraCards: [
			card("Cristal forgé", "Forged Crystal"),
			card("Étincelle forgée", "Forged Spark"),
		],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	{
		id: "dalana-the-healer",
		kind: "friend",
		name: "Dalana",
		nameEn: "Dalana, the Healer",
		title: "la Guérisseuse",
		abilityTitle: "Panser",
		abilityCharge: 5,
		abilityDescription: "Un joueur ou Gravehold gagne 4 points de vie.",
		deck: [
			card("Énergiser", "Energize"),
			card("Aura apaisante", "Soothing Aura"),
			card("Renforcer", "Enhance"),
			card("Restaurer", "Restore"),
		],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	{
		id: "fawn-the-alchemist",
		kind: "friend",
		name: "Fawn",
		nameEn: "Fawn, the Alchemist",
		title: "l'Alchimiste",
		abilityTitle: "Mixture caustique",
		abilityCharge: 6,
		abilityDescription:
			"Pour chaque sort du Chaudron, infligez deux fois autant de dégâts que son coût. Puis détruisez un sort du Chaudron.",
		setup:
			"Placez les Catalyseurs incendiaires face visible à côté du plateau, en paquet séparé : seules les cartes de Fawn permettent d'en gagner.",
		rule: "Le Chaudron est une zone au-dessus du plateau.",
		deck: [
			card("Infusion arcanique", "Arcane Infusion"),
			card("Breuvage bouillonnant", "Bubbling Brew"),
			card("Récolter des ingrédients", "Gather Ingredients"),
			card("Préparation", "Prepare"),
		],
		extraCards: [card("Catalyseur incendiaire", "Incendiary Catalyst")],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	{
		id: "myrna-the-scholar",
		kind: "friend",
		name: "Myrna",
		nameEn: "Myrna, the Scholar",
		title: "l'Érudite",
		abilityTitle: "Étudier les Anciens",
		abilityCharge: 4,
		abilityDescription: "Myrna gagne 4 Savoir.",
		setup: "Myrna gagne 2 Savoir.",
		deck: [
			card("Secrets anciens", "Ancient Secrets"),
			card("Archiver", "Archive"),
			card("Fouiller", "Delve"),
			card("Étudier", "Study"),
		],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	// The Caverns
	{
		id: "joanna-the-merchant",
		kind: "friend",
		name: "Joanna",
		nameEn: "Joanna, the Merchant",
		title: "la Marchande",
		abilityTitle: "Troc",
		abilityCharge: 4,
		abilityDescription:
			"Détruisez autant de cartes de l'Étal que vous le souhaitez. Un joueur gagne une carte de la réserve coûtant jusqu'à 3 fois ce nombre et la place dans sa main.",
		rule: "L'Étal est une zone au-dessus du plateau.",
		deck: [
			card("Collecter", "Collect"),
			card("Négoce", "Exchange"),
			card("Examiner la marchandise", "Inspect Wares"),
			card("Babioles récupérées", "Salvaged Baubles"),
		],
		expansion: "The Caverns",
	},
	// The Abyss
	{
		id: "xaxos-the-arcane-researcher",
		kind: "friend",
		name: "Xaxos",
		nameEn: "Xaxos, the Arcane Researcher",
		title: "le Chercheur des arcanes",
		abilityTitle: "Expérience réussie",
		abilityCharge: 4,
		abilityDescription:
			"Piochez 2 cartes du paquet Bienfait, résolvez-les dans l'ordre de votre choix, puis placez-les sous ce paquet.",
		setup:
			"Mélangez les cartes Bienfait face cachée : elles forment le paquet Bienfait, au-dessus du plateau.",
		rule: "Quand un joueur qui a un jeton Bouclier devrait subir des dégâts, ces dégâts sont évités et il défausse un jeton Bouclier.",
		deck: [
			card("Inspirer", "Inspire"),
			card("Rituel", "Ritual"),
			card("Sillage", "Slipstream"),
			card("Bulle de vide", "Void Bubble"),
		],
		extraCards: [
			card("Bienfait fortifiant", "Bolstering Boon"),
			card("Bienfait déclinant", "Decaying Boon"),
			card("Bienfait lumineux", "Glowing Boon"),
			card("Bienfait imprégné", "Imbued Boon"),
			card("Bienfait précipité", "Rushing Boon"),
			card("Bienfait croissant", "Swelling Boon"),
			card("Bienfait protecteur", "Warding Boon"),
		],
		expansion: "The Abyss",
	},
];

export const foes: FriendFoe[] = [
	// Le Commencement
	{
		id: "the-corrosion",
		kind: "foe",
		name: "La Corrosion",
		nameEn: "The Corrosion",
		abilityTitle: "Retour à la poussière",
		abilityCharge: 5,
		abilityDescription:
			"Retirez 2 jetons Pouvoir de chaque pouvoir en jeu. Gravehold subit 5 dégâts.",
		setup: "Placez les Signes d'épuisement au-dessus du plateau.",
		deck: [
			card("Sangsue", "Leech"),
			card("Renforcement", "Empower"),
			card("Inéluctable", "Imbue Inevitability"),
			card("Amoindrir", "Diminish"),
		],
		extraCards: [card("Signe d'épuisement", "Draining Sign")],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	{
		id: "the-cultist",
		kind: "foe",
		name: "Le Cultiste",
		nameEn: "The Cultist",
		abilityTitle: "Nourrir le rituel",
		abilityCharge: 4,
		abilityDescription:
			"Le Pylône instable gagne 2 points de vie. Puis retirez 1 jeton Pouvoir du Rituel de la flamme, 3 fois.",
		setup: "Mettez en jeu le Pylône instable et le Rituel de la flamme.",
		deck: [
			card("Brûler vif", "Burn Bright"),
			card("Fondre", "Melt"),
			card("Nourrir les flammes", "Feed the Flames"),
			card("Fumée étouffante", "Smothering Smog"),
		],
		extraCards: [
			card("Rituel de la flamme", "Ritual of Flame"),
			card("Pylône instable", "Volatile Pylon"),
		],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	{
		id: "the-scavenger",
		kind: "foe",
		name: "Le Charognard",
		nameEn: "The Scavenger",
		abilityTitle: "Achever les traînards",
		abilityCharge: 5,
		abilityDescription:
			"Le joueur qui a le moins de points de vie subit 4 dégâts.",
		deck: [
			card("Griffe charognarde", "Carrion Claw"),
			card("Cri strident", "Screeching Wail"),
			card("Récupérer", "Reclaim"),
			card("Entaille d'ombre", "Shadow Slash"),
		],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	{
		id: "the-swarm",
		kind: "foe",
		name: "L'Essaim",
		nameEn: "The Swarm",
		abilityTitle: "Appel de la ruche",
		abilityCharge: 5,
		abilityDescription:
			"Remettez en jeu le serviteur le plus bas de la défausse de la némésis. S'il n'y en a aucun, mettez en jeu 2 Larves à la place.",
		setup: "Placez les Larves au-dessus du plateau.",
		deck: [
			card("Grouiller", "Wriggle"),
			card("Cri d'appel", "Summoning Screech"),
			card("Fondre et dévorer", "Descend and Devour"),
			card("Chair boursouflée", "Blistered Flesh"),
		],
		extraCards: [card("Larve", "Broodling")],
		houseTranslation: true,
		expansion: "Le Commencement",
	},
	// The Caverns
	{
		id: "the-storm",
		kind: "foe",
		name: "La Tempête",
		nameEn: "The Storm",
		abilityTitle: "Conduit sanglant",
		abilityCharge: 4,
		abilityDescription:
			"Le joueur qui a le plus de sorts préparés gagne un Choc et le place dans sa main, puis il subit 1 dégât par sort préparé.",
		setup: "Placez les Chocs au-dessus du plateau : ils forment la pile Choc.",
		deck: [
			card("Tonnerre résonnant", "Echoing Thunder"),
			card("Éclair fourchu", "Forked Lightning"),
			card("Nuages envahissants", "Spreading Clouds"),
			card("Fractaliser", "Fractalize"),
		],
		extraCards: [card("Choc", "Shock")],
		expansion: "The Caverns",
	},
	// The Abyss
	{
		id: "the-traitor",
		kind: "foe",
		name: "Le Traître",
		nameEn: "The Traitor",
		abilityTitle: "Conduit sanglant",
		abilityCharge: 5,
		abilityDescription:
			"Si la défausse d'ordre du tour contient une carte d'ordre du tour de la némésis, mélangez-la dans le paquet d'ordre du tour. Sinon, Déchaînez 3 fois.",
		rule: "Si la némésis devrait piocher une carte et ne le peut pas, les joueurs perdent la partie.",
		deck: [
			card("Sombre marché", "Dark Bargain"),
			card("Ombre grandissante", "Growing Shadow"),
			card("Vrilles sinueuses", "Twisting Tendrils"),
			card("Toucher spectral", "Wraithtouch"),
		],
		expansion: "The Abyss",
	},
];
