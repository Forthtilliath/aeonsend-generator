import type { MageCards } from "../../types";
import { gem, spell } from "./helpers";

// Vague 1 : Aeon's End, Les Profondeurs, Les Sans-Noms. Noms des plateaux VF ;
// textes en traduction maison d'après le wiki, sauf Les Profondeurs (texte VF).
export const mageCards: Record<string, MageCards> = {
	// Adelheim
	"01": {
		starters: [
			gem(
				"Éclat d'améthyste",
				"Amethyst Shard",
				"Gagnez 1 éther.<br>Un allié peut piocher une carte, puis défausser une carte de sa main.",
			),
		],
		houseTranslation: true,
	},
	// Brama
	"02": {
		starters: [
			spell(
				"Lumière enterrée",
				"Buried Light",
				"Lancer : Infligez 1 dégât. Gagnez 1 éther.",
			),
		],
		houseTranslation: true,
	},
	// Kadir
	"03": {
		starters: [
			gem(
				"Éclat d'émeraude",
				"Emerald Shard",
				"Gagnez 1 éther.(ou)Un joueur gagne 1 point de vie.",
			),
		],
		houseTranslation: true,
	},
	// Xaxos
	"04": {
		starters: [
			spell(
				"Flash",
				"Flare",
				"Lancer : Révélez la première carte du paquet d'ordre du tour, puis replacez-la sur le dessus du paquet. Si vous avez révélé une carte Ordre du tour d'un joueur, infligez 3 dégâts. Sinon, infligez 1 dégât.",
			),
		],
		houseTranslation: true,
	},
	// Mist
	"05": {
		starters: [
			gem(
				"Éclat de grenat",
				"Garnet Shard",
				"Gagnez 1 éther.(ou)Lancez le sort préparé d'un joueur.",
			),
		],
		houseTranslation: true,
	},
	// Jian
	"06": {
		starters: [
			gem(
				"Éclat de pierre de lune",
				"Moonstone Shard",
				"Gagnez 1 éther.<br>Gagnez 1 éther supplémentaire qui ne peut être utilisé que pour acquérir une gemme.",
			),
		],
		houseTranslation: true,
	},
	// Lash
	"07": {
		starters: [
			gem(
				"Éclat de quartz",
				"Quartz Shard",
				"Gagnez 1 éther.<br>Révélez la première carte du paquet d'ordre du tour. Vous pouvez la placer sur le dessus ou en dessous de ce paquet. Si vous avez révélé une carte Ordre du tour d'un joueur, gagnez 1 éther supplémentaire.",
			),
		],
		houseTranslation: true,
	},
	// Phaedraxa
	"08": {
		starters: [
			gem(
				"Éclat de Tourmaline",
				"Tourmaline Shard",
				"Gagnez 1 éther.<br>Un allié peut subir 1 dégât. S'il le fait, il détruit une carte de sa main.",
			),
		],
		houseTranslation: true,
	},
	// Nym
	LP01: {
		starters: [
			spell(
				"Cendre",
				"Cinder",
				"Lancer : Infligez 1 dégât.(ou)Lancer : Gagnez 2 éthers.",
			),
		],
	},
	// Reeve
	LP02: {
		starters: [
			gem(
				"Éclat d'obsidienne",
				"Obsidian Shard",
				"Gagnez 1 éther.<br>Vous pouvez subir 1 dégât. Si vous le faites, gagnez 2 éthers supplémentaires.",
			),
		],
	},
	// Z'hana (Les Profondeurs)
	LP03: {
		starters: [
			spell(
				"Braise éternelle",
				"Eternal Ember",
				"Lancer : Infligez 1 dégât.(ou)Lancer : Lancez l'un de vos sorts préparés sans le défausser.",
			),
		],
	},
	// Malastar
	LSN01: {
		starters: [
			spell(
				"Immolation",
				"Immolate",
				"Lorsque préparé, quand vous subissez des dégâts, gagnez 1 charge.<br>Lancer : Infligez 1 dégât.",
			),
		],
		houseTranslation: true,
	},
};
