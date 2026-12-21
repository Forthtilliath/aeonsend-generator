import type { Mage } from "../../types";
import { FORTH_BOX_1 } from "../expansions";

// Mages inventés par l'auteur de l'app (boîte non officielle), recopiés de
// leurs plateaux. Complexité : le chiffre en bas à droite du plateau.
// Orientation d'une brèche fermée : côté jaune de la tuile.
export const mages: Mage[] = [
	{
		id: "FORTH01",
		name: "Forth",
		title: "L'Aventurier",
		breachs: ["open", "left", "right", "right"],
		complexity: 8,
		abilityPhase: "currentPlayerMain",
		abilityTitle: "Montée de niveau",
		abilityDescription:
			"Dépensez X jetons Expérience pour passer au niveau X+1. Forth regagne 1 point de vie. OU Si vous ne pouvez pas monter de niveau, gagnez 2 jetons Expérience.\nNiveau 10 uniquement : récupérez un sort de votre défausse et placez-le dans votre main.",
		abilityCharge: 3,
		startingHand: [
			{ count: 1, name: "Projectile arcanique" },
			{ count: 1, name: "Bourse de l'aventurier" },
			{ count: 1, name: "Journal d'aventurier" },
			{ count: 2, name: "Cristal" },
		],
		startingDeck: [
			{ count: 1, name: "Journal d'aventurier" },
			{ count: 3, name: "Cristal" },
			{ count: 1, name: "Étincelle" },
		],
		boardNote:
			"Forth commence au niveau 1. Le niveau maximum est 10. Au niveau 10, la capacité coûte 4 charges.\nGain d'expérience : 1 jeton Expérience par palier d'un serviteur tué.\nNiveaux clés : tous les 3 niveaux, Projectile arcanique gagne +1 dégât. Niveau 6 : changement de classe, et Projectile arcanique amélioré. Niveau 10 : Projectile arcanique amélioré.",
		expansion: FORTH_BOX_1,
	},
	{
		id: "FORTH02",
		name: "Lyra",
		title: "L'Érudite",
		breachs: ["open", "bottom", "right", "right"],
		complexity: 6,
		abilityPhase: "currentPlayerMain",
		abilityTitle: "Tais-toi, je parle",
		abilityDescription:
			"Détruisez une carte spéciale de votre main. Gagnez une carte spéciale du paquet d'amélioration dont le coût est égal au coût de la carte détruite plus X jetons Connaissance dépensés, et placez-la dans votre main. OU Gagnez 3 jetons Connaissance.",
		abilityCharge: 4,
		startingHand: [
			{ count: 1, name: "Éclat loquace" },
			{ count: 1, name: "Talisman bavard" },
			{ count: 2, name: "Cristal" },
			{ count: 1, name: "Étincelle" },
		],
		startingDeck: [
			{ count: 1, name: "Tome de restauration" },
			{ count: 1, name: "Tome de sagesse" },
			{ count: 3, name: "Cristal" },
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "FORTH03",
		name: "Nathalia",
		title: "L'Apothicaire",
		breachs: ["open", "right", "right", "right"],
		complexity: 4,
		abilityPhase: "currentPlayerMain",
		abilityTitle: "Prescience obscure",
		abilityDescription:
			"Révélez les 2 premières cartes de la pioche de la némésis. Vous pouvez jouer la carte de votre choix immédiatement :\n• Carte Pouvoir : ajoutez 2 jetons Pouvoir supplémentaires. Si elle n'a pas de coût de défausse, ajoutez « Défausser pour 8 éthers ».\n• Carte Attaque : transformez-la en carte Pouvoir avec 2 jetons Pouvoir, défaussable pour 8 éthers.\n• Carte Serviteur : placez 1 jeton Silence et 1 jeton Élémentaire au choix dessus.",
		abilityCharge: 5,
		startingHand: [
			{ count: 1, name: "Ordonnance d'urgence" },
			{ count: 1, name: "Perfusion arcanique" },
			{ count: 1, name: "Sédation" },
			{ count: 2, name: "Cristal" },
		],
		startingDeck: [
			{ count: 1, name: "Garde de nuit" },
			{ count: 1, name: "Injection ciblée" },
			{ count: 3, name: "Cristal" },
		],
		expansion: FORTH_BOX_1,
	},
];
