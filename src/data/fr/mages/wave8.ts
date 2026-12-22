import type { Mage } from "../../../types";

// Vague 8 : Le Commencement.
// Le Commencement : traduction maison d'après https://aeonsend.wiki.gg/,
// à aligner sur les cartes françaises imprimées.
export const mages: Mage[] = [
	{
		id: "LC01",
		name: "Brama (Le Commencement)",
		nameEn: "Brama (The Descent)",
		title: "La guide",
		breachs: ["open", "bottom", "right", "bottom"],
		complexity: 2,
		abilityPhase: "anyPlayerMain",
		abilityTitle: "Régénération",
		abilityDescription:
			"Gagnez 4 points de vie. Vous pouvez subir 2 dégâts. Si vous le faites, Gravehold gagne 4 points de vie.",
		abilityCharge: 5,
		startingHand: [
			{ count: 4, name: "Cristal" },
			{ count: 1, name: "Rage attisée" },
		],
		startingDeck: [
			{ count: 3, name: "Cristal" },
			{ count: 1, name: "Abnégatium" },
			{ count: 1, name: "Étincelle" },
		],
		expansion: "Le Commencement",
	},
	{
		id: "LC02",
		name: "Janti",
		nameEn: "Janti",
		title: "La murmure-brèche",
		breachs: ["none", "bottom", "left", "left"],
		complexity: 5,
		abilityPhase: "currentPlayerMain",
		abilityTitle: "Entrelacement",
		abilityDescription:
			"Acquérez la première carte de la pioche des infusions et prenez-la en main. OU Détruisez une infusion en jeu. Si vous le faites, infligez 8 dégâts.",
		abilityCharge: 4,
		startingHand: [
			{ count: 4, name: "Cristal" },
			{ count: 1, name: "Redirection" },
		],
		startingDeck: [
			{ count: 4, name: "Cristal" },
			{ count: 1, name: "Étincelle" },
		],
		expansion: "Le Commencement",
	},
	{
		id: "LC03",
		name: "Leisan",
		nameEn: "Leisan",
		title: "La chasseresse",
		breachs: ["open", "left", "bottom", "bottom"],
		complexity: 6,
		abilityPhase: "currentPlayerMain",
		abilityTitle: "Bestialité manifeste",
		abilityDescription:
			"Placez la tuile Bestialité sur votre plateau Joueur pour recouvrir cette capacité et appliquez ses effets « IMMÉDIATEMENT ». Vous ne pouvez plus utiliser cette capacité pendant cette partie.",
		abilityCharge: 6,
		startingHand: [
			{ count: 3, name: "Cristal" },
			{ count: 1, name: "Essence condensée" },
			{ count: 1, name: "Étincelle" },
		],
		startingDeck: [
			{ count: 3, name: "Cristal" },
			{ count: 2, name: "Étincelle" },
		],
		expansion: "Le Commencement",
	},
	{
		id: "LC04",
		name: "Mazahaedron (Le Commencement)",
		nameEn: "Mazahaedron (The Descent)",
		title: "Le moine",
		breachs: ["open", "left", "bottom", "bottom"],
		complexity: 3,
		abilityPhase: "anyPlayerMain",
		abilityTitle: "Mantra tellurique",
		abilityDescription:
			"Acquérez une carte d'une pile de la réserve coûtant 4 Ether ou moins. Un allié gagne un jeton Destin. OU Un joueur replace un jeton Destin dans la réserve de jetons et pioche cinq cartes.",
		abilityCharge: 5,
		startingHand: [
			{ count: 3, name: "Cristal" },
			{ count: 1, name: "Fragment de terre" },
			{ count: 1, name: "Étincelle" },
		],
		startingDeck: [
			{ count: 3, name: "Cristal" },
			{ count: 2, name: "Étincelle" },
		],
		boardNote:
			"Lorsqu'un joueur gagne un jeton Destin, il place ce jeton devant lui. Jusqu'à la fin de la partie, ce joueur applique tous les effets de ses jetons Destin à la fin de sa phase de pioche.",
		expansion: "Le Commencement",
	},
	{
		id: "LC05",
		name: "Raven",
		nameEn: "Raven",
		title: "La seule survivante",
		breachs: ["open", "top", "left", "bottom"],
		complexity: 8,
		abilityPhase: "currentPlayerMain",
		abilityTitle: "Exhumation",
		abilityDescription:
			"Gagnez 4 jetons Savoir. Révélez les trois premières cartes du paquet des rituels oubliés. Vous pouvez acquérir le nombre de cartes révélées de votre choix en payant leur coût avec des jetons Savoir. Prenez les cartes acquises en main. Placez les cartes restantes sous le paquet des rituels oubliés.",
		abilityCharge: 5,
		startingHand: [
			{ count: 2, name: "Cristal" },
			{ count: 1, name: "Œil de Raven" },
			{ count: 2, name: "Étincelle" },
		],
		startingDeck: [
			{ count: 3, name: "Cristal" },
			{ count: 1, name: "Lumière de la chercheuse" },
			{ count: 1, name: "Étincelle" },
		],
		boardNote:
			"La première carte du paquet des rituels oubliés est toujours face visible. Vous ne pouvez acquérir ces cartes qu'en utilisant les cartes et la capacité de Raven.",
		expansion: "Le Commencement",
	},
	{
		id: "LC06",
		name: "Thraxir (Le Commencement)",
		nameEn: "Thraxir (The Descent)",
		title: "Le commandant",
		breachs: ["open", "bottom", "bottom", "right"],
		complexity: 3,
		abilityPhase: "anyPlayerMain",
		abilityTitle: "Distorsion de la réalité",
		abilityDescription:
			"Ce joueur stabilise une brèche. Puis, consultez la brèche ouverte ayant le coût de stabilisation le plus élevé de ce joueur. Acquérez une carte de la réserve coûtant jusqu'à deux fois le coût de stabilisation de cette brèche. OU Si ce joueur ne possède aucune brèche fermée, infligez 8 dégâts.",
		abilityCharge: 4,
		startingHand: [
			{ count: 3, name: "Cristal" },
			{ count: 1, name: "Insuffline" },
			{ count: 1, name: "Étincelle" },
		],
		startingDeck: [
			{ count: 4, name: "Cristal" },
			{ count: 1, name: "Étincelle" },
		],
		expansion: "Le Commencement",
	},
];
