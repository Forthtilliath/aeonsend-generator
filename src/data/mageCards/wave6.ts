import type { MageCards } from "../../types";
import { CRYSTAL, SPARK } from "./base";
import { gem, relic, spell } from "./helpers";

// Vague 6 : Legacy of Gravehold. Traduction maison d'après le wiki.

const entangledTourmaline = gem(
	"Tourmaline enchevêtrée",
	"Entangled Tourmaline",
	"Gagnez 1 éther.<br>Vous pouvez placer une carte de votre main dans la main de Kel ou d'Ilya. Si vous le faites, ce mage place une carte de sa main dans la vôtre.",
);

const mazraStudies = spell(
	"Travaux de Mazra",
	"Mazra's Studies",
	"Lancer : Infligez 1 dégât.(ou)Stabilisez votre brèche III.",
);

const ripHelp = relic("Rip, apporte !", "Rip, Help!", "Gagnez 1 charge.");

/** « Si c'est la première Anomalie… » : fin commune des cartes de Nook. */
const anomalyReturn = (card: "un Cristal" | "une Étincelle") =>
	`Si c'est la première Anomalie que vous jouez ce tour, remettez cette carte dans le paquet Régularité et acquérez ${card} de ce paquet.`;

export const mageCards: Record<string, MageCards> = {
	// Arachnos
	LOG01: {
		starters: [
			spell(
				"Toile d'araignée",
				"Gossamer Web",
				"Lorsque préparé, quand vous acquérez une carte d'une pile de la réserve, gagnez 1 charge.<br>Lancer : Infligez 1 dégât.",
			),
		],
	},
	// Claudia
	LOG02: {
		starters: [
			spell(
				"Auréole jubilatoire",
				"Jubilant Halo",
				"Lancer : Infligez 1 dégât. Gagnez 1 éther qui ne peut être utilisé que pour acquérir une gemme.",
			),
			gem(
				"Éclat de miroir",
				"Mirror Shard",
				"Jouez cette carte comme une copie d'une gemme de votre main.",
			),
		],
	},
	// Dezmodia
	LOG03: {
		starters: [
			spell(
				"Étincelle du vide dévorante",
				"Devouring Voidspark",
				"Lorsque préparé, un sort supplémentaire peut être préparé sur cette brèche.<br>Lancer : Infligez 1 dégât. Infligez 1 dégât supplémentaire par autre sort préparé sur cette brèche.",
			),
			spell(
				"Étincelle du vide revigorante",
				"Invigorating Voidspark",
				"Lorsque préparé, un sort supplémentaire peut être préparé sur cette brèche.<br>Lancer : Infligez 1 dégât. Un allié pioche une carte par autre sort préparé sur cette brèche.",
			),
		],
	},
	// Gygar
	LOG04: {
		starters: [
			spell(
				"Attendre",
				"Bide",
				"Lorsque préparé, une fois par tour durant votre phase principale, vous pouvez gagner 1 éther.<br>Lancer : Infligez 1 dégât.",
			),
		],
	},
	// Ilya
	LOG05: {
		starters: [
			spell(
				"Cœur partagé",
				"Shared Heart",
				"Lancer : Infligez 1 dégât. Si vous êtes Ilya, infligez 1 dégât supplémentaire.(ou)Lancer : Infligez 1 dégât. Si vous êtes Kel, gagnez 1 point de vie.",
			),
			entangledTourmaline,
		],
	},
	// Inco
	LOG06: {
		starters: [
			gem(
				"Iris",
				"Iris",
				"Gagnez 1 éther.(hr)Quand cette carte est récoltée, gagnez 2 éthers.",
			),
			gem(
				"Tulipe",
				"Tulip",
				"Gagnez 1 éther.(hr)Quand cette carte est récoltée, acquérez une carte de la réserve coûtant 4 éthers ou moins.",
			),
			gem(
				"Dahlia",
				"Dahlia",
				"Gagnez 1 éther.(hr)Quand cette carte est récoltée, infligez 2 dégâts.",
			),
			spell(
				"Rose",
				"Rose",
				"Lancer : Infligez 1 dégât.(hr)Quand cette carte est récoltée, stabilisez l'une de vos brèches.",
			),
			gem(
				"Violette",
				"Violet",
				"Gagnez 1 éther.(hr)Quand cette carte est récoltée, un allié peut reprendre en main une carte de sa défausse.",
			),
			gem(
				"Tournesol",
				"Sunflower",
				"Gagnez 1 éther. Vous pouvez récolter une gemme de votre main.(hr)Quand cette carte est récoltée, gagnez 2 points de vie.",
			),
		],
	},
	// Indira
	LOG07: {
		starters: [
			spell(
				"Lueur éthérée",
				"Aetherial Glow",
				"Lorsque préparé, une fois par tour de chaque joueur, vous pouvez défausser un sort de votre main pour que ce joueur gagne 1 éther.<br>Lancer : Infligez 1 dégât.",
			),
			gem(
				"Opale magnifique",
				"Magnificent Opal",
				"Gagnez 1 éther.<br>Vous pouvez lancer un sort de votre défausse.",
			),
		],
	},
	// Kadir
	LOG08: {
		starters: [
			gem(
				"Émeraude ancienne",
				"Ancient Emerald",
				"Gagnez 1 éther.<br>Si vous avez 4 charges ou plus, un allié gagne 1 point de vie.",
			),
		],
	},
	// Kel
	LOG09: {
		starters: [
			entangledTourmaline,
			spell(
				"Âme scindée",
				"Split Soul",
				"Lancer : Infligez 1 dégât. Si vous êtes Kel, gagnez 1 éther.(ou)Lancer : Infligez 1 dégât. Si vous êtes Ilya, gagnez 1 charge.",
			),
		],
	},
	// Lost
	LOG10: {
		starters: [
			spell(
				"Forge en fusion",
				"Molten Forge",
				"Lancer : Infligez 1 dégât.(ou)Lancer : Gagnez 2 éthers qui ne peuvent être utilisés que pour acquérir des sorts.",
			),
			gem(
				"Lingot de bronze",
				"Bronze Ingot",
				"Gagnez 1 éther.<br>Si vous avez cinq sorts ou plus dans votre défausse, gagnez 2 éthers supplémentaires.",
			),
		],
	},
	// Malastar
	LOG11: {
		starters: [
			gem(
				"Zanite perfectionnée",
				"Zanite, Perfected",
				"Gagnez 1 éther.<br>Révélez la première carte du paquet Inventions. Si c'est une relique, gagnez 1 éther. Ensuite, placez cette carte sous ce paquet.",
			),
		],
		decks: [
			{
				name: "Paquet Inventions",
				note: "Mélangé face cachée à la mise en place. Ces cartes ne s'acquièrent qu'avec la capacité Éclair d'inspiration.",
				cards: [
					spell(
						"Invention : Locus cosmique",
						"Invention: Cosmic Locus",
						"Lancer : Infligez 2 dégâts. Malastar stabilise une brèche.",
						{ cost: 7, keyword: "echo" },
					),
					gem(
						"Invention : Diamant du démiurge",
						"Invention: Demiurge Diamond",
						"Gagnez 4 éthers. Malastar peut acquérir une carte de la réserve coûtant 4 éthers ou moins.",
						{ cost: 7 },
					),
					relic(
						"Invention : Galactoscope",
						"Invention: Galactoscope",
						"Connectez cette relique à la brèche d'un joueur. Quand un sort est lancé depuis cette brèche, le joueur qui le lance gagne 1 charge, et Malastar gagne 1 charge.",
						{ cost: 7 },
					),
					gem(
						"Invention : Facette directrice",
						"Invention: Guiding Facet",
						"Gagnez 5 éthers. Malastar peut reprendre en main une carte de sa défausse coûtant 3 éthers ou moins.",
						{ cost: 7 },
					),
					relic(
						"Invention : Gant du créateur",
						"Invention: Maker's Mitt",
						"Gagnez 1 charge ou détruisez une carte de votre main ou de votre défausse. Répétez cela deux fois. Malastar gagne un jeton éther.",
						{ cost: 7 },
					),
					spell(
						"Invention : Frappe météoritique",
						"Invention: Meteor Strike",
						"Lancer : Infligez 6 dégâts. Malastar peut piocher deux cartes. S'il le fait, il défausse deux cartes.",
						{ cost: 7 },
					),
					relic(
						"Invention : Quantoïde",
						"Invention: Quantoid",
						"Un allié pioche trois cartes, puis défausse une carte de sa main. Malastar pioche une carte.",
						{ cost: 7 },
					),
					spell(
						"Invention : Boucle solaire",
						"Invention: Solar Loop",
						"Lorsque préparé, au début de votre phase d'incantation, vous pouvez révéler la première carte de votre pioche. Vous pouvez détruire la carte révélée.<br>Lancer : Infligez 5 dégâts. Malastar peut détruire une carte de sa main ou de sa défausse.",
						{ cost: 7 },
					),
				],
			},
		],
	},
	// Mazra
	LOG12: {
		starters: [mazraStudies],
		decks: [
			{
				name: "Paquet Amélioration personnel",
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
						"Enseignements de Mazra",
						"Mazra's Teachings",
						"Lancer : Infligez 3 dégâts. Réduisez au silence un serviteur.",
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
					spell(
						"Chaîne de Mazra",
						"Mazra's Chain",
						"Lancer : Infligez 5 dégâts, répartis comme vous le souhaitez entre la némésis et un nombre quelconque de serviteurs.(ou)Lancer : Infligez 1 dégât. Vous pouvez lancer le sort préparé d'un allié sans le défausser.",
						{ cost: 6, count: 2 },
					),
					spell(
						"Décimation de Mazra",
						"Mazra's Decimation",
						"Lancer : Infligez 5 dégâts à la némésis. Infligez 5 dégâts à un serviteur.",
						{ cost: 9 },
					),
					spell(
						"Revivification de Mazra",
						"Mazra's Revivification",
						"Lancer : Infligez 4 dégâts. Un allié gagne 2 points de vie et peut piocher une carte.",
						{ cost: 9 },
					),
				],
			},
		],
	},
	// Nook
	LOG13: {
		starters: [
			gem(
				"Anomalie de Zeronia",
				"Zeronia Anomaly",
				`Gagnez 2 éthers. Un allié gagne 1 charge.<br>${anomalyReturn("un Cristal")}`,
				{ cost: 5 },
			),
			gem(
				"Anomalie photonique",
				"Photonix Anomaly",
				`Gagnez 1 éther.<br>${anomalyReturn("une Étincelle")}`,
				{ cost: 5 },
			),
			relic(
				"Anomalie mécanique",
				"Mechanek Anomaly",
				`Stabilisez l'une de vos brèches. Répétez cela une fois.<br>${anomalyReturn("un Cristal")}`,
				{ cost: 5 },
			),
			gem(
				"Anomalie éternelle",
				"Eternus Anomaly",
				`Gagnez 2 éthers.<br>${anomalyReturn("un Cristal")}`,
				{ cost: 5 },
			),
			gem(
				"Anomalie du néant",
				"Nihilum Anomaly",
				`Gagnez 2 éthers. Réduisez au silence un serviteur.<br>${anomalyReturn("un Cristal")}`,
				{ cost: 5 },
			),
		],
		decks: [
			{
				name: "Paquet Régularité",
				note: "Posé à côté du plateau à la mise en place.",
				cards: [
					{ ...CRYSTAL, count: 4 },
					{ ...SPARK, count: 1 },
				],
			},
		],
	},
	// Qu
	LOG14: {
		starters: [
			gem(
				"Filon de l'oubli",
				"Oblivion Lode",
				"Résolvez le jeton Bâtisseur, puis retournez-le.",
			),
			gem(
				"Veine corrompue",
				"Corrupted Vein",
				"Résolvez le jeton Destructeur, puis retournez-le.",
			),
		],
	},
	// Razra
	LOG15: {
		starters: [ripHelp],
		decks: [
			{
				name: "Paquet Amélioration personnel",
				note: "Mis de côté à la mise en place. Ces cartes ne s'acquièrent qu'avec la capacité Dresser Rip.",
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
						"Rip, explore !",
						"Rip, Scout!",
						"Acquérez une carte de la réserve coûtant 4 éthers ou moins et placez-la sur votre pioche.",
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
					relic(
						"Rip, protège !",
						"Rip, Protect!",
						"Un allié pioche deux cartes. Réduisez au silence un serviteur.",
						{ cost: 6, count: 2 },
					),
					relic(
						"Rip, garde !",
						"Rip, Guard!",
						"Gagnez 2 points de vie. Les alliés gagnent collectivement 3 charges.(ou)Subissez 2 dégâts. Placez un Pouvoir du paquet Némésis en jeu dans la défausse de la némésis.",
						{ cost: 9 },
					),
					relic(
						"Rip, patrouille !",
						"Rip, Patrol!",
						"Acquérez un sort de la réserve et prenez-le en main. Défaussez un jeton Feu de votre position sur la carte.",
						{ cost: 9 },
					),
				],
			},
		],
	},
	// Soskel
	LOG16: {
		starters: [
			spell(
				"Manœuvre aveuglante",
				"Blinding Gambit",
				"Lorsque préparé, quand votre carte Ordre du tour est piochée, vous pouvez la placer sous le paquet d'ordre du tour au lieu de jouer votre tour.<br>Lancer : Infligez 1 dégât.",
			),
			gem(
				"Silex de protection",
				"Bastion Flint",
				"Gagnez 1 éther.<br>S'il y a au moins trois cartes Ordre du tour de joueurs dans la défausse d'ordre du tour, gagnez 1 charge.",
			),
		],
	},
	// Talix
	LOG17: {
		starters: [
			gem(
				"Poudre infinie",
				"Powdered Infinitum",
				"Gagnez 1 éther par Étincelle que vous avez préparée.",
			),
		],
	},
	// Taqren
	LOG18: {
		starters: [
			gem(
				"Pierre protectrice",
				"Warding Stone",
				"Gagnez 1 éther.<br>La prochaine fois que vous stabilisez ou ouvrez une brèche ce tour, gagnez 2 éthers supplémentaires.",
			),
		],
	},
	// Thraxir
	LOG19: {
		starters: [
			gem(
				"Quartz purifiant",
				"Cleansing Quartz",
				"Gagnez 1 éther.(ou)Si vous avez stabilisé ou ouvert une brèche ce tour, acquérez un sort de la réserve coûtant 4 éthers ou moins.",
			),
		],
	},
	// Xaxos
	LOG20: {
		starters: [
			spell(
				"Vampire d'essence",
				"Essence Leech",
				"Lorsque préparé, quand un allié gagne une charge pour la première fois durant son tour, gagnez 1 charge.<br>Lancer : Infligez 1 dégât.",
			),
		],
		decks: [
			{
				name: "Paquet Jugement",
				note: "Mélangé face cachée à la mise en place. Ces cartes ne s'acquièrent qu'avec la capacité Accroître le potentiel.",
				cards: [
					spell(
						"Jugement brutal",
						"Brutal Reckoning",
						"Lancer : Infligez 8 dégâts, répartis comme vous le souhaitez entre un nombre quelconque de serviteurs.(ou)Lancer : Infligez 10 dégâts à la némésis.",
						{ cost: 8 },
					),
					spell(
						"Jugement cosmique",
						"Cosmic Reckoning",
						"Lancer : Si c'est le premier sort que vous lancez ce tour, un allié pioche quatre cartes et prépare autant de sorts de sa main qu'il le souhaite sur ses brèches ouvertes ou fermées.",
						{ cost: 8 },
					),
					spell(
						"Jugement mortel",
						"Dead Reckoning",
						"Lancer : Infligez 4 dégâts.",
						{
							cost: 8,
							keyword: "echo",
						},
					),
					spell(
						"Jugement élémentaire",
						"Elemental Reckoning",
						"Lancer : Infligez 3 dégâts.<br>Un joueur ou Gravehold gagne 3 points de vie.",
						{ cost: 8 },
					),
					spell(
						"Jugement final",
						"Final Reckoning",
						"Lancer : Infligez 4 dégâts.<br>Révélez les trois premières cartes de votre pioche. Vous pouvez détruire autant de ces cartes que vous le souhaitez.",
						{ cost: 8 },
					),
					spell(
						"Jugement nocturne",
						"Nocturnal Reckoning",
						"Lancer : Les alliés gagnent collectivement 4 charges. Révélez le paquet d'ordre du tour, puis remettez-le dans l'ordre de votre choix.(ou)Lancer : Infligez 8 dégâts.",
						{ cost: 8 },
					),
				],
			},
		],
	},
	// Yan Magda
	LOG21: {
		starters: [
			spell(
				"Œil surnaturel",
				"Eldritch Eye",
				"Lorsque préparé, quand vous ouvrez une brèche durant votre tour, infligez 2 dégâts.<br>Lancer : Infligez 1 dégât.",
			),
		],
	},
};
