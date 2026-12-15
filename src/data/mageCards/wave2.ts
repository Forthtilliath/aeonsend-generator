import type { MageCards } from "../../types";
import { gem, spell } from "./helpers";

// Vague 2 : Guerre Éternelle, Le Vide, Ténèbres d'Ailleurs. Noms des plateaux
// VF, textes en traduction maison d'après le wiki.
export const mageCards: Record<string, MageCards> = {
	// Dezmodia (Guerre Éternelle)
	GE01: {
		starters: [
			gem(
				"Tesson de l'oubli",
				"Oblivion Shard",
				"Gagnez 2 éthers qui ne peuvent pas être utilisés pour acquérir une relique ou un sort.",
			),
		],
		houseTranslation: true,
	},
	// Garu
	GE02: {
		starters: [
			spell(
				"Torche",
				"Torch",
				"Lancer : Infligez 1 dégât.(ou)Lancer : Stabilisez la brèche d'un joueur.",
			),
		],
		houseTranslation: true,
	},
	// Gex
	GE03: {
		starters: [
			gem(
				"Géode brisée",
				"Shattered Geode",
				"Gagnez 1 éther.<br>Vous pouvez prendre en main la première carte de la défausse d'un allié.",
			),
		],
		houseTranslation: true,
	},
	// Mazahaedron
	GE04: {
		starters: [
			gem(
				"Cœur du monde",
				"Worldheart Shard",
				"Gagnez 1 éther.(ou)Gagnez 2 éthers qui ne peuvent être utilisés que pour acquérir une carte. Placez la prochaine carte que vous acquérez ce tour sur la défausse d'un allié.",
			),
		],
		houseTranslation: true,
	},
	// Mist (Guerre Éternelle)
	GE05: {
		starters: [
			gem(
				"Écrin d'améthyste",
				"Amethyst Paragon",
				"Gagnez 1 éther.<br>Un allié peut préparer un sort de sa main sur ses brèches ouvertes ou fermées.",
			),
		],
		houseTranslation: true,
	},
	// Quilius
	GE06: {
		starters: [
			spell(
				"Extinction",
				"Extinguish",
				"Lancer : Infligez 1 dégât.<br>Si ces dégâts font défausser un serviteur du paquet Némésis, Quilius gagne un jeton Trophée.",
			),
		],
		houseTranslation: true,
	},
	// Ulgimor
	GE07: {
		starters: [
			gem(
				"Tesson de charbon",
				"Coal Shard",
				"Si vous avez 2 points de vie ou moins, détruisez cette carte.<br>Sinon, gagnez 3 éthers, gagnez 1 charge et subissez 2 dégâts.",
			),
		],
		houseTranslation: true,
	},
	// Yan Magda
	GE08: {
		starters: [
			spell(
				"Illumination",
				"Illuminate",
				"Lorsque préparé, quand vous stabilisez ou ouvrez l'une de vos brèches durant votre tour, infligez 1 dégât.<br>Lancer : Infligez 1 dégât.",
			),
		],
		houseTranslation: true,
	},
	// Moineau
	LV01: {
		starters: [
			spell(
				"Consumer",
				"Smolder",
				"Ce sort peut être préparé sur une brèche fermée sans qu'elle soit stabilisée.<br>Lancer : Infligez 1 dégât.",
			),
		],
		houseTranslation: true,
	},
	// Xaxos (Le Vide)
	LV02: {
		starters: [
			spell(
				"Bûcher",
				"Pyre",
				"Lancer : Infligez 1 dégât.<br>Un allié peut défausser une carte de sa main. S'il le fait, infligez 2 dégâts supplémentaires.",
			),
		],
		houseTranslation: true,
	},
	// Indira
	TA01: {
		starters: [
			gem(
				"Opales jumelles",
				"Twin Opal",
				"Gagnez 1 éther.<br>Vous pouvez lancer un sort de votre main.",
			),
		],
		houseTranslation: true,
	},
	// Vestige
	TA02: {
		starters: [
			gem(
				"Éclat de vide",
				"Void Shard",
				"Gagnez 1 éther.<br>Gagnez 1 éther supplémentaire qui ne peut être utilisé que pour stabiliser ou ouvrir une brèche.",
			),
		],
		houseTranslation: true,
	},
};
