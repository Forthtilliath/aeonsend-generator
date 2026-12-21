import type { MageCard, MageCards, MageCardType } from "../../types";

// Cartes des mages inventés (boîte non officielle) : pas de nom anglais.
// Même syntaxe de texte que les cartes du marché (cf. utils/cardText.ts).

const card =
	(type: MageCardType) =>
	(
		name: string,
		cost: number,
		description: string,
		extra: Partial<MageCard> = {},
	): MageCard => ({ name, type, cost, description, ...extra });

const gem = card("gem");
const relic = card("relic");
const spell = card("spell");

export const mageCards: Record<string, MageCards> = {
	// Forth
	FORTH01: {
		starters: [
			spell(
				"Projectile arcanique",
				0,
				"Lancer : Infligez 1 dégât.<br><b>Niveau 3 :</b> Infligez 1 dégât supplémentaire.",
				{ keyword: "link" },
			),
			gem(
				"Bourse de l'aventurier",
				0,
				"Gagnez 1 éther.<br><b>Niveau 5 :</b> Gagnez 1 éther supplémentaire.<br><b>Niveau 9 :</b> Gagnez 1 éther supplémentaire.",
			),
			relic(
				"Journal d'aventurier",
				0,
				"Gagnez 1 jeton Expérience. Vous pouvez dépenser 4 éthers pour échanger cette carte avec Grimoire du voyageur.(ou)Détruisez cette carte pour gagner 1 charge.",
			),
		],
		decks: [
			{
				name: "Évolutions du journal",
				note: "Le Journal d'aventurier s'échange contre le Grimoire du voyageur, qui s'échange contre le Codex légendaire.",
				cards: [
					relic(
						"Grimoire du voyageur",
						3,
						"Gagnez 2 jetons Expérience. Vous pouvez dépenser 6 éthers pour échanger cette carte avec Codex légendaire.(ou)Détruisez cette carte pour gagner 2 charges.",
					),
					relic(
						"Codex légendaire",
						6,
						"Gagnez 3 jetons Expérience.(ou)Détruisez cette carte pour gagner 3 charges.",
					),
				],
			},
			{
				name: "Sorts de classe",
				note: "Liés au changement de classe du niveau 6 (voir le plateau).",
				cards: [
					spell(
						"Sceau du gardien",
						3,
						"Lorsque préparé, réduisez de 1 les dégâts que vous subissez, jusqu'à un minimum de 1.<br>Lancer : Infligez 3 dégâts.<br><b>Niveau 9 :</b> Infligez 1 dégât supplémentaire.<br><b>Niveau 10 :</b> Gagnez 1 jeton Bouclier.",
					),
					spell(
						"Décharge arcanique",
						3,
						"Lancer : Infligez 5 dégâts. Vous pouvez répartir les dégâts du sort comme vous le souhaitez entre un nombre quelconque d'ennemis.<br><b>Niveau 9 :</b> Infligez 1 dégât supplémentaire.<br><b>Niveau 10 :</b> Réduisez un serviteur au silence.",
					),
					spell(
						"Lumière transcendante",
						3,
						"Lancer : Infligez 3 dégâts. Soignez 2 points de vie répartis librement entre les alliés.<br><b>Niveau 9 :</b> Infligez 1 dégât supplémentaire.<br><b>Niveau 10 :</b> Soignez 3 points de vie répartis librement entre les alliés et Gravehold.",
					),
				],
			},
		],
	},
	// Lyra
	FORTH02: {
		starters: [
			gem("Éclat loquace", 0, "Gagnez 1 éther."),
			relic("Talisman bavard", 0, "Gagnez 1 charge."),
			relic("Tome de restauration", 0, "Gagnez 1 point de vie."),
			relic("Tome de sagesse", 0, "Gagnez 1 Connaissance."),
		],
		decks: [
			{
				name: "Paquet d'amélioration",
				note: "Cartes spéciales gagnées par la capacité de Lyra, de coût 3, 6 et 9 (même nom, effet plus fort).",
				cards: [
					gem("Éclat loquace", 3, "Gagnez 2 éthers."),
					gem(
						"Éclat loquace",
						6,
						"Gagnez 2 éthers. Les alliés gagnent collectivement 1 jeton éther.",
					),
					gem(
						"Éclat loquace",
						9,
						"Gagnez 2 éthers. Les alliés gagnent collectivement 2 jetons éther.",
					),
					relic(
						"Talisman bavard",
						3,
						"Gagnez 1 charge. Un allié gagne 1 charge.",
					),
					relic(
						"Talisman bavard",
						6,
						"Gagnez 1 charge. Un allié gagne 2 charges.",
					),
					relic(
						"Talisman bavard",
						9,
						"Gagnez 1 charge. Les alliés gagnent collectivement 3 charges.",
					),
					relic("Tome de restauration", 3, "Un joueur gagne 1 point de vie."),
					relic("Tome de restauration", 6, "Un joueur gagne 2 points de vie."),
					relic(
						"Tome de restauration",
						9,
						"Les joueurs gagnent collectivement 3 points de vie, répartis librement.",
					),
					relic("Tome de sagesse", 3, "Gagnez 2 Connaissances."),
					relic("Tome de sagesse", 6, "Gagnez 3 Connaissances."),
					relic(
						"Tome de sagesse",
						9,
						"Gagnez 3 Connaissances.(ou)Dépensez 2 Connaissances pour réduire un serviteur au silence.",
					),
				],
			},
		],
	},
	// Nathalia
	FORTH03: {
		starters: [
			gem(
				"Ordonnance d'urgence",
				0,
				"Gagnez 1 éther.<br>Gagnez 2 éthers supplémentaires pour défausser une carte Pouvoir de la némésis.",
			),
			relic(
				"Perfusion arcanique",
				0,
				"Connectez cette relique à une brèche d'un joueur. Lorsqu'un sort est préparé sur cette brèche, ce sort gagne : « Lorsque préparé, si vous faites défausser une carte Pouvoir de la némésis, placez un jeton Élémentaire au choix sur la némésis. »",
			),
			spell(
				"Sédation",
				0,
				"Lancer : Infligez 1 dégât. Vous pouvez réduire un serviteur au silence.",
			),
			gem(
				"Garde de nuit",
				0,
				"Gagnez 1 éther.(hr)Lorsque vous défaussez cette carte durant le tour de la némésis, gagnez 3 jetons éther.",
			),
			spell(
				"Injection ciblée",
				0,
				"Lancer : Infligez 1 dégât. Placez un jeton Élémentaire au choix sur un serviteur ou la némésis.",
			),
		],
	},
};
