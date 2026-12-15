import type { MageCards } from "../../types";
import { gem, relic, spell, uncosted } from "./helpers";

// Vague 7 : Past and Future, Origins, Evolution. Traduction maison d'après le
// wiki ; noms des plateaux traduits (cf. us/mages/wave7.ts). « Savoir » traduit
// Knowledge.

const ability = uncosted("ability");

/** Carte de la zone de capacité d'Ona : texte commun, puis le texte gagné. */
const onaAbility = (name: string, nameEn: string, gained: string) =>
	ability(
		name,
		nameEn,
		`Quand vous échangez une carte contre celle-ci, placez-la dans la zone de capacité d'Ona.<br>Tant qu'elle s'y trouve, votre capacité gagne le texte : « ${gained} »`,
	);

export const mageCards: Record<string, MageCards> = {
	// Auren
	PF01: {
		starters: [
			gem(
				"Ferraille",
				"Iron Scrap",
				"Gagnez 1 éther.<br>Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Routeur d'Énergie.<br>Quand vous ouvrez une brèche ce tour, gagnez 1 Savoir.",
			),
			spell(
				"Prototype d'Automate",
				"Automaton Prototype",
				"Lancer : Infligez 1 dégât.<br>Si vous avez vaincu un serviteur du paquet Némésis ce tour, gagnez 1 Savoir.<br>Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Hélicoptère.",
			),
			gem(
				"Ferraille de cuivre",
				"Copper Scrap",
				"Gagnez 1 éther.<br>Si vous avez lancé au moins trois sorts ce tour, gagnez 1 Savoir. Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Stabilisateur de Structure.",
			),
			gem(
				"Ferraille d'aluminium",
				"Aluminum Scrap",
				"Gagnez 1 éther.<br>Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Infuseur d'Éther.<br>Quand vous acquérez un sort ce tour, gagnez 1 Savoir.",
			),
		],
		decks: [
			{
				name: "Zone d'échange",
				note: "Ces cartes ne s'obtiennent qu'en échange d'une carte de départ d'Auren.",
				cards: [
					relic(
						"Infuseur d'Éther",
						"Aether Infuser",
						"Connectez cette relique à la brèche d'un joueur. Quand un sort est lancé depuis cette brèche, le joueur qui le lance gagne 1 éther.",
						{ cost: 3 },
					),
					relic(
						"Routeur d'Énergie",
						"Energy Router",
						"Connectez cette relique à la brèche d'un joueur. Quand un sort est lancé depuis cette brèche, un joueur gagne 1 point de vie.",
						{ cost: 3 },
					),
					spell(
						"Hélicoptère",
						"Heliocopter",
						"Lancer : Infligez 2 dégâts.<br>Gagnez 1 charge.",
						{ cost: 4 },
					),
					relic(
						"Stabilisateur de Structure",
						"Structure Stabilizer",
						"Connectez cette relique à la brèche d'un joueur. Quand un sort est lancé depuis cette brèche, Gravehold gagne 1 point de vie.",
						{ cost: 5 },
					),
				],
			},
		],
	},
	// Willow
	PF02: {
		starters: [
			relic(
				"Innovation",
				"Innovation",
				"Gagnez 1 Savoir.(ou)Dépensez 2 Savoir. Détruisez une carte de votre main ou de votre défausse et acquérez une carte du même type de la réserve coûtant jusqu'à 4 éthers de plus que la carte détruite.",
			),
			relic("Capteur Solaire", "Suncatcher", "Gagnez 1 éther."),
		],
	},
	// Ona
	PF03: {
		starters: [
			gem(
				"Flamme Fossilisée",
				"Fossilized Flame",
				"Gagnez 1 éther.<br>Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Submerger.<br>Quand vous acquérez une carte coûtant 5 éthers ou plus ce tour, gagnez 1 Savoir.",
			),
			gem(
				"Géode Dorée",
				"Golden Geode",
				"Gagnez 1 éther.<br>Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Détruire.<br>Quand vous ouvrez une brèche ce tour, gagnez 1 Savoir.",
			),
			spell(
				"Balise de Siphonnage",
				"Leeching Beacon",
				"Quand vous préparez ce sort, si un sort coûtant 5 éthers ou plus est préparé sur une brèche adjacente, gagnez 1 Savoir.<br>Lancer : Infligez 1 dégât.<br>Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Maintenir.",
			),
		],
		decks: [
			{
				name: "Zone d'échange",
				note: "Ces cartes ne s'obtiennent qu'en échange d'une carte de départ d'Ona.",
				cards: [
					onaAbility(
						"Submerger",
						"Overwhelm",
						"Lancez l'un de vos sorts préparés.",
					),
					onaAbility(
						"Maintenir",
						"Sustain",
						"Préparez un sort de votre défausse.",
					),
					onaAbility(
						"Détruire",
						"Destroy",
						"Acquérez un sort de la réserve coûtant 5 éthers ou moins.",
					),
				],
			},
		],
	},
	// Nadea
	PF04: {
		starters: [
			gem(
				"Inscriptions Royales",
				"Royal Inscriptions",
				"Gagnez 1 éther. Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Pierre ancienne.(hr)Rappel : Gagnez 1 Savoir.",
			),
			gem(
				"Tourmaline Brute",
				"Raw Tourmaline",
				"Gagnez 1 éther. Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Spectralite. Quand vous acquérez une carte coûtant 6 éthers ou plus ce tour, gagnez 1 Savoir.",
			),
		],
		decks: [
			{
				name: "Zone d'échange",
				note: "Ces cartes ne s'obtiennent qu'en échange d'une carte de départ de Nadea.",
				cards: [
					gem(
						"Pierre ancienne",
						"Legacy Coin",
						"Gagnez 2 éthers.(hr)Rappel : Un allié gagne un jeton éther.",
						{ cost: 5 },
					),
					gem(
						"Spectralite",
						"Spectralite",
						"Gagnez 2 éthers.(hr)Rappel : Placez sur votre pioche une gemme ou une relique jouée ce tour.",
						{ cost: 5 },
					),
				],
			},
		],
	},
	// Kavoc
	PF05: {
		starters: [
			spell(
				"Rituel Interdit",
				"Forbidden Ritual",
				"Lorsque préparé, une fois durant votre phase principale, vous pouvez subir 1 dégât pour gagner 1 Savoir.<br>Lancer : Infligez 1 dégât.",
			),
			spell(
				"Étincelle Sombre",
				"Darkspark",
				"Lancer : Infligez 1 dégât.<br>Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Lance Cérébrale.",
			),
			gem(
				"Pierre de Sang",
				"Bloodstone",
				"Gagnez 1 éther.<br>Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Pierre d'Âme.",
			),
		],
		decks: [
			{
				name: "Zone d'échange",
				note: "Ces cartes ne s'obtiennent qu'en échange d'une carte de départ de Kavoc.",
				cards: [
					spell(
						"Lance Cérébrale",
						"Brain Lance",
						"Lancer : Infligez 2 dégâts. Vous pouvez dépenser autant de Savoir que vous le souhaitez : ce sort inflige 2 dégâts supplémentaires par Savoir dépensé.",
						{ cost: 4 },
					),
					gem(
						"Pierre d'Âme",
						"Soulstone",
						"Gagnez 2 éthers.<br>Vous pouvez dépenser 1 Savoir. Si vous le faites, gagnez 2 éthers supplémentaires.",
						{ cost: 5 },
					),
				],
			},
		],
	},
	// Bayli
	PF06: {
		starters: [
			spell(
				"Aura Flamboyante",
				"Flaming Aura",
				"Lancer : Préparez un sort de votre main coûtant 5 éthers ou moins. Reprenez cette carte en main.",
			),
		],
	},
	// Shoshana
	PF07: {
		starters: [
			gem(
				"Encre Imprégnée",
				"Imbued Ink",
				"Gagnez 1 éther.(ou)Votre Attache peut défausser une gemme. Si elle le fait, gagnez 2 éthers, et la prochaine carte que vous acquérez ce tour va sur la défausse de votre Attache.",
			),
		],
		decks: [
			{
				name: "Pour votre Attache",
				note: "Remplace un Cristal de la main de départ de l'allié choisi comme Attache.",
				cards: [
					gem(
						"Facette de l'Âme",
						"Soul Facet",
						"Gagnez 1 éther.<br>Shoshana peut défausser autant de cartes de sa main qu'elle le souhaite. Ensuite, elle peut acquérir une gemme de la réserve coûtant au plus le nombre de cartes ainsi défaussées, et la prendre en main.",
					),
				],
			},
		],
	},
	// Rhys
	PF08: {
		starters: [
			gem(
				"Carte de Circuit Imprimé",
				"Circuit Board",
				"Gagnez 1 éther.(ou)Retirez 3 compteurs de coût d'une brèche Artificielle.",
			),
		],
	},
	// Naftir
	PF09: {
		starters: [
			spell(
				"Anneau Vorpal",
				"Vorpal Fang",
				"Lancer : Si ce sort est lancé depuis la brèche dévorante de Naftir, infligez 2 dégâts. Sinon, infligez 1 dégât.",
			),
		],
	},
	// Lilly
	PF10: {
		starters: [
			spell(
				"Appât",
				"Lure",
				"Lancer : Infligez 1 dégât. Si un serviteur du paquet Némésis est vaincu ainsi, placez-le sur la défausse de Lilly.",
			),
		],
	},
	// Kiri et Phénix
	ORI01: {
		starters: [
			spell(
				"Brasier condensé",
				"Condensed Pyre",
				"Lorsque préparé, une fois par tour durant votre phase principale, gagnez 1 Savoir.<br>Lancer : Infligez 1 dégât.",
			),
		],
		decks: [
			{
				name: "Paquet Phénix",
				note: "Mélangé face cachée à gauche du plateau du Phénix. La capacité de Kiri en prépare et lance les cartes.",
				cards: [
					spell(
						"Étincelle du Phénix",
						"Phoenix Spark",
						"Lancer : Infligez 1 dégât. Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Embrasement du Phénix.",
					),
					spell(
						"Braise du Phénix",
						"Phoenix Ember",
						"Lancer : Infligez 1 dégât. Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Déflagration du Phénix.",
					),
					spell(
						"Flash du Phénix",
						"Phoenix Flare",
						"Lancer : Infligez 1 dégât. Vous pouvez dépenser 2 Savoir pour échanger cette carte contre Brûlure du Phénix.",
					),
				],
			},
			{
				name: "Zone d'échange",
				note: "Les sorts Phénix coûtant 3 ou plus, obtenus en échange d'une carte du paquet Phénix.",
				cards: [
					spell(
						"Embrasement du Phénix",
						"Phoenix Blaze",
						"Lancer : Infligez 2 dégâts. Kiri gagne un jeton éther. Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Bûcher du Phénix.",
						{ cost: 3 },
					),
					spell(
						"Déflagration du Phénix",
						"Phoenix Blast",
						"Lancer : Infligez 3 dégâts. Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Inferno du Phénix.",
						{ cost: 3 },
					),
					spell(
						"Brûlure du Phénix",
						"Phoenix Scorch",
						"Lancer : Infligez 2 dégâts. Un joueur peut défausser une carte pour gagner une charge. Vous pouvez dépenser 3 Savoir pour échanger cette carte contre Calcination du Phénix.",
						{ cost: 3 },
					),
					spell(
						"Bûcher du Phénix",
						"Phoenix Pyre",
						"Lancer : Infligez 3 dégâts. Un joueur gagne 1 point de vie.",
						{ cost: 6 },
					),
					spell(
						"Inferno du Phénix",
						"Phoenix Inferno",
						"Lancer : Infligez 5 dégâts.",
						{
							cost: 6,
						},
					),
					spell(
						"Calcination du Phénix",
						"Phoenix Char",
						"Lancer : Infligez 4 dégâts. Kiri gagne une charge.",
						{ cost: 6 },
					),
				],
			},
		],
	},
	// Dorian
	EVO01: {
		starters: [
			spell(
				"Distorsion Spatiale",
				"Spatial Distortion",
				"Lorsque préparé, vous pouvez développer une carte de la réserve ou de la zone de développement qui n'a pas de coût de développement, pour la moitié de son coût, arrondie au supérieur.<br>Lancer : Infligez 1 dégât.",
			),
		],
	},
};
