import type { MageCards } from "../../types";
import { gem, minion, relic, spell } from "./helpers";

// Vague 8 : Le Commencement (noms des plateaux VF, textes VF ou traduits
// du wiki), The Caverns, The Abyss et Tales of
// Old Gravehold (traduction maison). « Savoir » traduit Knowledge, comme sur
// les plateaux du Commencement.

/** Relique Infusion de Janti : connectée à une brèche, avec son effet. */
const infusion = (name: string, nameEn: string, effect: string) =>
	relic(
		name,
		nameEn,
		`Connectez cette relique à la brèche d'un joueur. ${effect}`,
		{ cost: 7 },
	);

/** Facette d'Alcheia : le type de carte que paient ses éthers. */
const facet = (name: string, nameEn: string, target: string, count?: number) =>
	gem(
		name,
		nameEn,
		`Gagnez 1 éther.(ou)Vous pouvez défausser autant d'autres facettes que vous le souhaitez. Gagnez 2 éthers, plus 2 éthers par carte ainsi défaussée. Ces éthers ne peuvent être utilisés que pour acquérir ${target}.`,
		{ cost: 1, ...(count ? { count } : {}) },
	);

/** Serviteur du paquet Adversaire de Quilius (6 points de vie). */
const challenger = (
	name: string,
	nameEn: string,
	gained: string,
	persistent: string,
) =>
	minion(
		name,
		nameEn,
		6,
		`Vaincu : Si c'est le tour de Quilius, placez ce serviteur dans sa zone de capacité. Sa capacité gagne « ${gained} »(hr)Durable : ${persistent}`,
	);

export const mageCards: Record<string, MageCards> = {
	// Brama (Le Commencement)
	LC01: {
		starters: [
			spell(
				"Rage attisée",
				"Funneled Rage",
				"Lorsque préparé, quand vous subissez des dégâts, gagnez un jeton éther. Quand un joueur devrait subir des dégâts, vous pouvez les subir à sa place.<br>Lancer : Infligez 1 dégât.",
			),
			gem(
				"Abnégatium",
				"Eternium",
				"Gagnez 1 éther.<br>Vous pouvez subir 1 dégât. Si vous le faites, un allié gagne un jeton éther.",
			),
		],
		houseTranslation: true,
	},
	// Janti
	LC02: {
		starters: [
			spell(
				"Redirection",
				"Redirector",
				"Lancer : Infligez 1 dégât.<br>Résolvez une fois de plus tous les effets sur la brèche d'où ce sort est lancé, ou connectés à elle.",
			),
		],
		decks: [
			{
				name: "Pioche des infusions",
				note: "Mélangée face cachée à côté du plateau. Ces cartes ne s'acquièrent qu'avec la capacité Entrelacement.",
				cards: [
					infusion(
						"Infusion dorée",
						"Golden Infusion",
						"Quand un sort est lancé depuis cette brèche, le joueur qui le lance gagne 2 éthers.",
					),
					infusion(
						"Infusion infernale",
						"Infernal Infusion",
						"Quand un sort est lancé depuis cette brèche, ce sort inflige 2 dégâts supplémentaires.",
					),
					relic(
						"Infusion de fer",
						"Iron Infusion",
						"Si cette carte est détruite, infligez 5 dégâts.(hr)Connectez cette relique à la brèche d'un joueur. Quand un sort est lancé depuis cette brèche, Janti gagne 1 charge.",
						{ cost: 7 },
					),
					infusion(
						"Infusion miroir",
						"Mirrored Infusion",
						"Quand un sort est lancé depuis cette brèche, le joueur qui le lance peut le reprendre en main au lieu de le défausser.",
					),
					infusion(
						"Infusion de saphir",
						"Sapphire Infusion",
						"Deux sorts peuvent être préparés sur cette brèche.",
					),
					infusion(
						"Infusion spirituelle",
						"Spirit Infusion",
						"Quand un sort est lancé depuis cette brèche, le joueur qui le lance peut détruire une carte de sa main.",
					),
				],
			},
		],
		houseTranslation: true,
	},
	// Leisan
	LC03: {
		starters: [
			gem(
				"Essence condensée",
				"Unsealed Essence",
				"Gagnez 1 éther. Si vous n'avez pas encore activé votre capacité durant cette partie, gagnez 1 éther supplémentaire.",
			),
		],
		decks: [
			{
				name: "Paquet Forme ultime",
				note: "Mélangé face cachée à côté du plateau. Ces cartes ne s'acquièrent que grâce à la capacité de Leisan.",
				cards: [
					spell(
						"Giga Inferno",
						"Giga Inferno",
						"Lancer : Infligez 5 dégâts.<br>Un joueur stabilise une brèche.<br>Un joueur gagne 1 charge.",
						{ cost: 8 },
					),
					spell(
						"Comète colossale",
						"Hulking Comet",
						"Lancer : Infligez 4 dégâts.<br>Un allié pioche trois cartes et défausse une carte de sa main.",
						{ cost: 8 },
					),
					spell(
						"Bourrasque de montagne",
						"Mountain Gust",
						"Lancer : Infligez 6 dégâts, répartis comme vous le souhaitez entre un nombre quelconque d'ennemis.",
						{ cost: 8 },
					),
					gem(
						"Jasmite titanesque",
						"Titanic Jasmite",
						"Gagnez 4 éthers.<br>Vous pouvez placer la prochaine carte que vous acquérez ce tour dans la main d'un joueur.",
						{ cost: 8 },
					),
					relic(
						"Obélisque imposant",
						"Towering Obelisk",
						"Un allié gagne 3 charges.(ou)Un joueur détruit jusqu'à deux cartes de sa main ou de sa défausse.",
						{ cost: 8 },
					),
				],
			},
		],
		houseTranslation: true,
	},
	// Mazahaedron (Le Commencement)
	LC04: {
		starters: [
			gem(
				"Fragment de terre",
				"Fragment of Earth",
				"Gagnez 1 éther. Vous pouvez placer la prochaine carte que vous acquérez ce tour sur la défausse d'un allié. Si vous le faites, gagnez 1 Savoir.(ou)Dépensez 2 Savoir. Si vous le faites, gagnez 3 charges.",
			),
		],
		houseTranslation: true,
	},
	// Raven
	LC05: {
		starters: [
			gem(
				"Œil de Raven",
				"Raven's Eye",
				"Gagnez 1 éther.(ou)Vous pouvez dépenser autant de Savoir que le coût de la première carte du paquet des rituels oubliés pour l'acquérir.",
			),
			gem(
				"Lumière de la chercheuse",
				"Seeker's Light",
				"Gagnez 1 éther.<br>Vous pouvez placer la première carte du paquet des rituels oubliés sous ce paquet.",
			),
		],
		decks: [
			{
				name: "Paquet des rituels oubliés",
				note: "Mélangé à côté du plateau, première carte face visible. Ces cartes ne s'acquièrent qu'avec les cartes et la capacité de Raven.",
				cards: [
					gem("Fluidium", "Fluidium", "Gagnez 2 éthers.<br>Gagnez 1 Savoir.", {
						cost: 2,
						count: 2,
					}),
					spell(
						"Vrille synaptique",
						"Synapse Tendril",
						"Lorsque préparé, une fois par tour durant votre phase principale, vous pouvez dépenser 2 Savoir. Si vous le faites, infligez 2 dégâts.<br>Lancer : Infligez 4 dégâts.",
						{ cost: 3, count: 2 },
					),
					relic(
						"Élixir énergisant",
						"Energizing Elixir",
						"Un allié pioche deux cartes.<br>Vous pouvez dépenser 2 Savoir pour détruire une carte de votre main ou de votre défausse.",
						{ cost: 4, count: 2 },
					),
					spell(
						"Arc de l'intellect",
						"Arc of Intellect",
						"Lancer : Infligez 6 dégâts. Vous pouvez dépenser 1 Savoir pour répartir ces dégâts comme vous le souhaitez entre un nombre quelconque d'ennemis.",
						{ cost: 6, count: 2 },
					),
					spell(
						"Secrets anciens",
						"Ancient Secrets",
						"Lancer : Infligez 7 dégâts. Vous pouvez perdre autant de Savoir que vous le souhaitez : infligez 1 dégât supplémentaire par Savoir perdu ainsi.",
						{ cost: 7, count: 2 },
					),
				],
			},
		],
		houseTranslation: true,
	},
	// Thraxir (Le Commencement)
	LC06: {
		starters: [
			gem(
				"Insuffline",
				"Infuser",
				"Durant le tour d'un joueur, quand ce joueur stabilise ou ouvre une brèche, vous pouvez défausser cette carte. Si vous le faites, gagnez 2 jetons éther.(hr)Gagnez 1 éther.",
			),
		],
		houseTranslation: true,
	},
	// Alcheia
	TC01: {
		starters: [
			gem(
				"Géode",
				"Geode",
				"Gagnez 1 éther.(ou)Piochez une facette du paquet des facettes et prenez-la en main.",
			),
		],
		decks: [
			{
				name: "Paquet des facettes",
				note: "Mélangé face cachée à la mise en place. Une facette détruite retourne sous ce paquet.",
				cards: [
					facet("Facette scintillante", "Glittering Facet", "une gemme"),
					facet("Facette brillante", "Glowing Facet", "un sort", 2),
					facet("Facette ésotérique", "Arcane Facet", "une relique"),
				],
			},
		],
	},
	// Quilius (The Caverns)
	TC02: {
		starters: [
			spell(
				"Coup dans le dos",
				"Backstab",
				"Lancer : Infligez 2 dégâts à un serviteur.(ou)Lancer : Infligez 1 dégât.",
			),
		],
		decks: [
			{
				name: "Paquet Adversaire",
				note: "Mélangé face cachée à la mise en place. Les cartes de la zone de capacité de Quilius ne sont jamais défaussées, et leurs effets Durable ne s'appliquent pas.",
				cards: [
					challenger(
						"Bylek blindé",
						"Armored Bylek",
						"Lancez le sort préparé d'un joueur sans le défausser.",
						"Un joueur ou Gravehold subit 1 dégât.",
					),
					challenger(
						"Petit du Léviathan",
						"Leviathan Hatchling",
						"Gravehold gagne 2 points de vie.",
						"Gravehold subit 1 dégât.",
					),
					challenger(
						"Scarabée pentagramme",
						"Pentagram Beetle",
						"Un allié pioche une carte.",
						"Déchaînez. Ce serviteur subit 1 dégât.",
					),
					challenger(
						"Happeur rapide",
						"Swift Snapper",
						"Gagnez 1 point de vie.",
						"Un joueur subit 1 dégât.",
					),
				],
			},
		],
	},
	// Xaxos (The Abyss)
	AB01: {
		starters: [
			gem(
				"Siphonite",
				"Siphonite",
				"Gagnez 1 éther. Vous pouvez faire gagner 1 point de vie à un ennemi. Si vous le faites, gagnez 1 éther supplémentaire.",
			),
		],
	},
	// Kain
	TOG01: {
		starters: [
			spell(
				"Lumière éclatée",
				"Spilt Light",
				"Lancer : Infligez 1 dégât.<br>Un joueur peut défausser une carte de sa main. S'il le fait, il gagne un jeton éther.",
			),
		],
	},
};
