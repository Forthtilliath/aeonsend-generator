import type { MageCards } from "../../types";
import { gem, spell, uncosted } from "./helpers";

// Vague 9 : Beyond the Breach, The Surface, The Returned. Traduction maison
// d'après le wiki (textes de la campagne de financement, à revérifier à la
// sortie en boutique).

const treasure = uncosted("treasure");

/** Amélioration de la brèche Prototype de Stake. */
const upgrade = (
	name: string,
	nameEn: string,
	cost: number,
	effect: string,
) => ({
	name,
	nameEn,
	type: "upgrade" as const,
	cost,
	description: effect,
});

/** Ronce ardente d'Inco (The Surface) : 5 éthers, deux exemplaires. */
const firethorn = (name: string, nameEn: string, effect: string) =>
	spell(name, nameEn, effect, { cost: 5, count: 2 });

export const mageCards: Record<string, MageCards> = {
	// Dezmodia (Beyond the Breach)
	BTB01: {
		starters: [
			gem(
				"Éclat de vision",
				"Vision Shard",
				"Gagnez 1 éther.(ou)Révélez les deux premières cartes de la Cachette de Dezmodia. Replacez chacune sur le dessus ou en dessous de ce paquet.",
			),
			gem("Pierre énergisée", "Energized Stone", "Gagnez 1 charge."),
		],
		decks: [
			{
				name: "Cachette de Dezmodia",
				note: "Sept trésors de niveau 2, mélangés face cachée à côté du plateau. La capacité de Dezmodia les met en jeu.",
				cards: [
					treasure(
						"Électinium calcifié",
						"Calcified Electinium",
						"Placez ce trésor à côté d'une pile de gemmes ou de reliques de la réserve coûtant 5 éthers ou plus. Quand un joueur acquiert une carte de cette pile, il la prend en main.<br>Durant la phase principale d'un joueur, si cette pile est vide, il peut détruire ce trésor pour gagner 4 charges.",
					),
					treasure(
						"Bobine corrompue",
						"Corrupted Coil",
						"Quand un joueur ouvre une brèche, un joueur gagne un jeton éther.<br>Durant sa phase principale, un joueur peut détruire ce trésor pour infliger deux fois autant de dégâts que le nombre de ses brèches ouvertes.",
					),
					treasure(
						"Réseau fongique",
						"Fungal Network",
						"Après qu'un joueur a résolu sa capacité, placez un jeton Pouvoir sur ce trésor ; ce joueur peut acquérir une carte de la réserve coûtant 4 éthers ou moins.<br>Durant sa phase principale, un joueur peut détruire autant de cartes de sa main ou de sa défausse que de jetons Pouvoir sur ce trésor, puis détruire ce trésor.",
					),
					treasure(
						"Éclat de cœur de glace",
						"Ice-Heart Shard",
						"Placez ce trésor à côté d'une pile de gemmes ou de reliques de la réserve. Les cartes de cette pile coûtent 1 éther de moins.<br>Durant sa phase principale, un joueur qui a en main au moins deux gemmes ou reliques coûtant 2 éthers ou plus peut détruire ce trésor pour qu'un allié pioche trois cartes.",
					),
					treasure(
						"Dyaminium poli",
						"Polished Dyaminium",
						"Placez ce trésor à côté d'une pile de la réserve. Quand un joueur acquiert une carte de cette pile, il gagne une charge.<br>Durant la phase principale d'un joueur, si cette pile est vide, il peut détruire ce trésor pour que Gravehold gagne 3 points de vie.",
					),
					treasure(
						"Flûte runique",
						"Runic Flute",
						"Placez ce trésor à côté d'une pile de sorts de la réserve. Quand un joueur acquiert une carte de cette pile, il peut la placer sur sa pioche.<br>Durant sa phase principale, un joueur peut détruire ce trésor pour lancer autant de ses sorts préparés qu'il le souhaite.",
					),
					treasure(
						"Cortex temporel",
						"Time Cortex",
						"Quand ce trésor est mis en jeu, chaque joueur stabilise l'une de ses brèches.<br>Durant sa phase principale, un joueur qui a au moins quatre sorts préparés peut détruire ce trésor pour mélanger sa carte Ordre du tour dans le paquet d'ordre du tour.",
					),
				],
			},
		],
	},
	// Indira (Beyond the Breach)
	BTB02: {
		starters: [
			gem("Opale fusionnée", "Fused Opal", "Gagnez 1 éther.(ou)Conjurez."),
		],
	},
	// Nook (Beyond the Breach)
	BTB03: {
		starters: [
			gem(
				"Cristal supérieur",
				"Superior Crystal",
				"Gagnez 3 éthers et échangez cette carte contre Cristal imprégné.(ou)Gagnez 1 éther.",
			),
			spell(
				"Étincelle supérieure",
				"Superior Spark",
				"Lancer : Infligez 3 dégâts et échangez cette carte contre Étincelle imprégnée.(ou)Lancer : Infligez 1 dégât.",
			),
		],
		decks: [
			{
				name: "Zone d'échange",
				note: "Pour échanger une carte, placez-la dans la zone d'échange, puis placez la carte obtenue sur votre défausse.",
				cards: [
					gem(
						"Cristal imprégné",
						"Infused Crystal",
						"Gagnez 2 éthers et échangez cette carte contre Cristal terne.(ou)Gagnez 1 éther.",
					),
					spell(
						"Étincelle imprégnée",
						"Infused Spark",
						"Lancer : Infligez 2 dégâts et échangez cette carte contre Étincelle terne.(ou)Lancer : Infligez 1 dégât.",
					),
					gem(
						"Cristal terne",
						"Dim Crystal",
						"Gagnez 1 éther.<br>Échangez cette carte contre Cristal vide.",
					),
					spell(
						"Étincelle terne",
						"Dim Spark",
						"Lancer : Infligez 1 dégât et échangez cette carte contre Étincelle vide.",
					),
					gem(
						"Cristal vide",
						"Empty Crystal",
						"Quand cette carte est détruite, remettez-la dans la zone d'échange.(hr)Gagnez 0 éther.",
					),
					spell(
						"Étincelle vide",
						"Empty Spark",
						"Quand cette carte est détruite, remettez-la dans la zone d'échange.(hr)Lancer : Infligez 0 dégât.",
					),
				],
			},
		],
	},
	// Remnant (Beyond the Breach)
	BTB04: {
		starters: [
			gem(
				"Éclat violet",
				"Violet Shard",
				"Gagnez 1 éther.<br>Un allié peut défausser une carte de sa main. S'il le fait, gagnez 2 éthers qui ne peuvent être utilisés que pour stabiliser ou ouvrir une brèche.",
			),
		],
	},
	// Stake
	BTB05: {
		starters: [
			gem(
				"Pierre de sagesse",
				"Sagestone",
				"Gagnez 1 éther.<br>Vous pouvez perdre 1 Savoir. Si vous le faites, gagnez une charge.",
			),
			spell(
				"Lumière perçante",
				"Piercing Light",
				"Lancer : Infligez 1 dégât.<br>Si Stake a amélioré sa brèche Prototype au moins une fois durant cette partie, vous pouvez détruire cette carte.",
			),
		],
		decks: [
			{
				name: "Améliorations de brèche",
				note: "Mises de côté à la mise en place. La capacité Bricolage en ajoute une à la brèche Prototype, contre autant de Savoir que son coût.",
				cards: [
					upgrade(
						"Efficacité améliorée",
						"Upgraded Efficiency",
						2,
						"Deux sorts peuvent être préparés sur la brèche Prototype de Stake.",
					),
					upgrade(
						"Énergétique améliorée",
						"Upgraded Energetics",
						2,
						"La première fois à chaque tour qu'un sort est lancé depuis la brèche Prototype de Stake, Stake gagne une charge.",
					),
					upgrade(
						"Réflexe amélioré",
						"Upgraded Reflex",
						3,
						"Quand un sort est lancé depuis la brèche Prototype de Stake, un allié pioche une carte.",
					),
					upgrade(
						"Concentration améliorée",
						"Upgraded Focus",
						4,
						"Quand un sort est lancé depuis la brèche Prototype de Stake, ce sort inflige 2 dégâts supplémentaires.",
					),
					upgrade(
						"Potentiel amélioré",
						"Upgraded Potential",
						6,
						"Quand un sort est lancé depuis la brèche Prototype de Stake, ce sort inflige 3 dégâts supplémentaires.",
					),
				],
			},
		],
	},
	// Wolf
	BTB06: {
		starters: [
			gem(
				"Pierre funeste",
				"Doomstone",
				"Gagnez 3 éthers. Wolf gagne 2 jetons Fatalité.(ou)Wolf perd 1 jeton Fatalité.",
			),
			spell(
				"Hurlement funeste",
				"Doom Howl",
				"Lancer : Infligez 3 dégâts. Wolf gagne 2 jetons Fatalité.(ou)Lancer : Wolf perd 1 jeton Fatalité.",
			),
		],
	},
	// Inco (The Surface)
	TS01: {
		starters: [
			gem(
				"Émeraude de genèse",
				"Genesis Emerald",
				"Gagnez 1 éther.(ou)Défaussez deux cartes de votre main. Si vous le faites, acquérez la première carte du paquet Ronces ardentes et placez-la sur la défausse d'un joueur.",
			),
		],
		decks: [
			{
				name: "Paquet Ronces ardentes",
				note: "Ce n'est pas une pile de la réserve. Sa première carte est toujours face visible ; Inco peut dépenser 5 éthers pour l'acquérir.",
				cards: [
					firethorn(
						"Ronce ardente arquée",
						"Arcing Firethorn",
						"Lancer : Infligez 3 dégâts.<br>Vous pouvez lancer le sort préparé d'un joueur. Si vous le faites, ce sort inflige 1 dégât supplémentaire.",
					),
					firethorn(
						"Ronce ardente fleurie",
						"Blooming Firethorn",
						"Lancer : Infligez 2 dégâts.<br>Conjurez.",
					),
					firethorn(
						"Ronce ardente apaisante",
						"Calming Firethorn",
						"Lancer : Infligez 3 dégâts.<br>Gagnez 1 charge.",
					),
					firethorn(
						"Ronce ardente imprégnée",
						"Imbued Firethorn",
						"Lancer : Infligez 3 dégâts.<br>Vous pouvez détruire une carte de votre main.",
					),
					firethorn(
						"Ronce ardente révélatrice",
						"Revealing Firethorn",
						"Lancer : Infligez 3 dégâts.<br>Stabilisez votre brèche ayant le coût de stabilisation le plus faible.",
					),
				],
			},
		],
	},
	// Qu (The Surface)
	TS02: {
		starters: [
			gem(
				"Valite moulée",
				"Molded Valite",
				"Gagnez 1 éther.<br>Vous pouvez retourner la carte Forme de Qu.",
			),
		],
	},
	// Tressa
	TR01: {
		starters: [
			gem("Transmatérium", "Transmaterium", "Gagnez 1 charge."),
			spell(
				"Translocation",
				"Translocate",
				"Lancer : Infligez 1 dégât. Vous pouvez placer la première carte du Coffre de Tressa sous ce paquet.",
			),
		],
		decks: [
			{
				name: "Coffre de Tressa",
				note: "Cinq trésors de niveau 3, mélangés face cachée, première carte face visible. En début de partie, révélez-en deux : mettez-en un en jeu et placez l'autre sous le paquet.",
				cards: [
					treasure(
						"Posture alchimique",
						"Alchemic Stance",
						"À la fin de votre tour, avant de piocher, vous pouvez reprendre en main une relique ou un sort de votre défausse.",
					),
					treasure(
						"Posture d'artefact",
						"Artifact Stance",
						"Une fois par tour, vous pouvez détruire une gemme ou une relique de votre main coûtant 2 éthers ou plus. Si vous le faites, acquérez une carte de la réserve coûtant jusqu'à 2 éthers de plus que la carte détruite.",
					),
					treasure(
						"Posture de brèche",
						"Breach Stance",
						"Une fois par tour durant votre phase principale, vous pouvez défausser une carte de votre main. Si vous le faites, stabilisez votre brèche fermée ayant le coût de stabilisation le plus faible.",
					),
					treasure(
						"Posture du créateur",
						"Creator Stance",
						"Les gemmes et les reliques vous coûtent 1 éther de moins.",
					),
					treasure(
						"Posture de surcharge",
						"Overload Stance",
						"À la fin de votre phase d'incantation :<br>si vous avez lancé un ou deux sorts, infligez 1 dégât ;<br>si vous avez lancé trois sorts ou plus, infligez 4 dégâts.",
					),
				],
			},
		],
	},
	// Yan Magda (The Returned)
	TR02: {
		starters: [
			spell(
				"Flamme prédite",
				"Foretold Flame",
				"Lorsque préparé, quand un joueur ouvre une brèche, infligez 2 dégâts.<br>Lancer : Infligez 1 dégât.",
			),
		],
	},
};
