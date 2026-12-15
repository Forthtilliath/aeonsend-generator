import type { MageCards } from "../../types";
import { gem, relic, spell } from "./helpers";

// Vague 4 : Une Ère Nouvelle, Rêves Brisés, De Vieux Souvenirs, À l'État
// Sauvage. Noms des cartes de départ d'après les plateaux VF ; textes en
// traduction maison d'après le wiki, sauf Inco et Razra (texte VF).
export const mageCards: Record<string, MageCards> = {
	// Claudia
	UEN01: {
		starters: [
			gem(
				"Étherscope",
				"Aetherscope",
				"Gagnez 1 éther.(ou)Un allié peut perdre 1 charge. S'il le fait, gagnez 2 charges.",
			),
		],
		houseTranslation: true,
	},
	// Gygar
	UEN02: {
		starters: [
			spell("Raz-de-marée", "Tidal Surge", "Lancer : Gagnez 1 charge."),
		],
		houseTranslation: true,
	},
	// Lost
	UEN03: {
		starters: [
			gem(
				"Forge du cœur",
				"Heart Forge",
				"Gagnez 1 éther.(ou)Détruisez un Cristal ou une Étincelle de votre main. Acquérez une carte du même type du paquet Forge et prenez-la en main.",
			),
		],
		decks: [
			{
				name: "Paquet Forge",
				note: "Mis de côté à la mise en place. Ces cartes ne s'acquièrent qu'avec la Forge du cœur, et comptent comme des Cristaux et des Étincelles.",
				cards: [
					gem("Cristal forgé", "Forged Crystal", "Gagnez 2 éthers.", {
						count: 5,
					}),
					spell(
						"Étincelle forgée",
						"Forged Spark",
						"Lancer : Infligez 2 dégâts.",
						{ count: 4 },
					),
				],
			},
		],
		houseTranslation: true,
	},
	// Rhia
	UEN04: {
		starters: [
			gem(
				"Poche planaire",
				"Planar Pocket",
				"Gagnez 1 éther.<br>Gagnez 2 éthers supplémentaires qui ne peuvent être utilisés que pour acquérir une relique.",
			),
		],
		houseTranslation: true,
	},
	// Sahala
	UEN05: {
		starters: [
			gem(
				"Météorite étincelante",
				"Sparkling Meteorite",
				"Gagnez 1 éther.(ou)Gagnez 3 éthers qui ne peuvent être utilisés que pour stabiliser ou ouvrir une brèche.",
			),
		],
		houseTranslation: true,
	},
	// Soskel
	UEN06: {
		starters: [
			gem(
				"Pièce fétiche",
				"Lucky Coin",
				"Gagnez 1 éther.<br>Vous pouvez perdre 1 charge. Si vous le faites, gagnez 2 éthers supplémentaires.",
			),
		],
		houseTranslation: true,
	},
	// Talix
	UEN07: {
		starters: [
			relic(
				"Embrasium",
				"Furnacium",
				"Gagnez 1 éther.<br>Défaussez jusqu'à trois sorts de votre main. Gagnez 1 éther par sort défaussé ainsi.<br>Vous pouvez placer cette carte sur votre pioche.",
			),
		],
		houseTranslation: true,
	},
	// Taqren
	UEN08: {
		starters: [
			spell(
				"Don de l'esprit",
				"Gift of Spirit",
				"Lancer : Infligez 1 dégât.(ou)Lancer : Un allié pioche une carte.",
			),
		],
		houseTranslation: true,
	},
	// Nook
	RB01: {
		starters: [
			relic(
				"Orbe mystique",
				"Mystic Orb",
				"Gagnez 1 charge.<br>Lancez un sort de votre main. Remettez ce sort dans sa pile de la réserve, si possible. Vous pouvez perdre 1 charge pour acquérir un sort de la réserve coûtant moins que le sort lancé.",
			),
		],
		houseTranslation: true,
	},
	// Qu (De Vieux Souvenirs)
	DVS01: {
		starters: [
			relic(
				"Changement de forme",
				"Change Form",
				"Qu retourne la tuile Forme.",
			),
			gem(
				"Radite fusionnée",
				"Melded Radite",
				"Gagnez 0 éther.<br>Vous pouvez lancer le sort préparé d'un joueur.",
			),
		],
		houseTranslation: true,
	},
	// Mazra
	DVS02: {
		starters: [
			spell(
				"Travaux de Mazra",
				"Mazra's Studies",
				"Lancer : Infligez 1 dégât.(ou)Stabilisez votre brèche III.",
			),
		],
		decks: [
			{
				name: "Paquet Amélioration de Mazra",
				note: "Mis de côté à la mise en place. Ces cartes ne s'acquièrent qu'avec la capacité Recherches.",
				cards: [
					spell(
						"Arc de Mazra",
						"Mazra's Arc",
						"Lancer : Infligez 3 dégâts. Stabilisez votre brèche fermée ayant le coût de stabilisation le plus faible.",
						{ cost: 3, count: 2 },
					),
					spell(
						"Sagesse de Mazra",
						"Mazra's Wisdom",
						"Lancer : Infligez 2 dégâts. Un allié pioche une carte.",
						{ cost: 3, count: 2 },
					),
					spell(
						"Don de Mazra",
						"Mazra's Gift",
						"Lancer : Infligez 4 dégâts. Un allié gagne 1 charge.(ou)Lancer : Infligez 4 dégâts. Un allié gagne 1 point de vie.",
						{ cost: 6, count: 2 },
					),
					spell(
						"Inferno de Mazra",
						"Mazra's Inferno",
						"Lancer : Infligez 6 dégâts.(ou)Lancer : Infligez 4 dégâts. Détruisez une carte de votre main.",
						{ cost: 6, count: 2 },
					),
				],
			},
		],
		houseTranslation: true,
	},
	// Inco
	AES01: {
		starters: [
			gem(
				"Émeraude verdoyante",
				"Verdant Emerald",
				"Gagnez 1 éther.(ou)Acquérez une Épine de rose du paquet Épines de rose. Placez cette carte sur la défausse d'un joueur.",
			),
		],
		decks: [
			{
				name: "Paquet Épines de rose",
				note: "Ce n'est pas une pile de la réserve. Inco acquiert ces cartes avec l'Émeraude verdoyante, ou en dépensant 2 éthers.",
				cards: [
					spell(
						"Épine de rose",
						"Rose Thorn",
						"Lancer : Infligez 2 dégâts. Vous pouvez remettre cette carte dans le paquet Épines de rose.",
						{ cost: 2, count: 10 },
					),
				],
			},
		],
	},
	// Razra
	AES02: {
		starters: [relic("Rip, apporte !", "Rip, Help!", "Gagnez 1 charge.")],
		decks: [
			{
				name: "Paquet Dressage",
				note: "Mis de côté à la mise en place. Ces cartes ne s'acquièrent qu'avec la capacité Dressage.",
				cards: [
					relic(
						"Rip, va chercher !",
						"Rip, Fetch!",
						"Stabilisez votre brèche fermée ayant le coût de stabilisation le plus faible. Vous pouvez détruire une carte de votre main.",
						{ cost: 3, count: 2 },
					),
					relic(
						"Rip, vas-y !",
						"Rip, Go!",
						"Stabilisez la brèche d'un allié. Cet allié gagne 1 charge.",
						{ cost: 3, count: 2 },
					),
					relic(
						"Rip, attaque !",
						"Rip, Attack!",
						"Un allié peut préparer un sort de sa main. Lancez jusqu'à deux sorts préparés par des joueurs. Les sorts lancés ainsi infligent 1 dégât supplémentaire.",
						{ cost: 6, count: 2 },
					),
					relic(
						"Rip, mange !",
						"Rip, Eat!",
						"Un allié gagne 2 charges et peut détruire une carte de sa main.",
						{ cost: 6, count: 2 },
					),
				],
			},
		],
	},
};
