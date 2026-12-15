import type { MageCards } from "../../types";
import { gem, spell } from "./helpers";

// Vague 5 : Les Parias, Retour à Gravehold, Le Village du Sud. Noms des
// plateaux VF ; textes en traduction maison d'après le wiki, sauf Reth (texte VF).

const entwinedAmethyst = gem(
	"Améthyste entrelacée",
	"Entwined Amethyst",
	"Gagnez 1 éther.<br>Quand vous défaussez cette carte durant le tour d'un allié, gagnez 1 charge.",
);

export const mageCards: Record<string, MageCards> = {
	// Ilya
	P01: {
		starters: [
			entwinedAmethyst,
			gem(
				"Sororitine de force",
				"Trulite of Force",
				"Gagnez 1 éther.<br>Un allié peut défausser une carte de sa main. S'il le fait, gagnez 1 éther qui ne peut être utilisé que pour acquérir un sort, ou pour stabiliser ou ouvrir une brèche.",
			),
		],
		houseTranslation: true,
	},
	// Qu
	P02: {
		starters: [
			spell(
				"Appel du Vide",
				"Call of the Void",
				"Lorsque préparé, la première fois à chaque tour que vous jouez une gemme ou une relique coûtant 1 éther ou plus, jouez-la deux fois, puis remettez-la dans la réserve.<br>Lancer : Infligez 1 dégât.",
			),
		],
		houseTranslation: true,
	},
	// Arachnos
	P03: {
		starters: [
			spell(
				"Convergence",
				"Convergence",
				"Lorsque préparé, quand vous jouez une gemme ou une relique coûtant 3 éthers ou plus, gagnez 1 charge.<br>Lancer : Infligez 1 dégât.",
			),
		],
		houseTranslation: true,
	},
	// Taqren (Les Parias)
	P04: {
		starters: [
			gem(
				"Amplificateur ésotérique",
				"Esoteric Amplifier",
				"Gagnez 1 éther.<br>Vous pouvez subir 1 dégât.",
			),
		],
		houseTranslation: true,
	},
	// Z'hana
	P05: {
		starters: [
			gem(
				"Graveur de glyphes",
				"Glyph Carver",
				"Gagnez 1 éther.(ou)Placez 1 jeton Glyphe sur une carte de la réserve.",
			),
		],
		houseTranslation: true,
	},
	// Thraxir
	P06: {
		starters: [
			gem(
				"Siphon de Sans-Nom",
				"Nameless Siphon",
				"Gagnez 1 éther.(ou)Un allié peut défausser une carte de sa main. S'il le fait, stabilisez l'une de vos brèches.",
			),
		],
		houseTranslation: true,
	},
	// Dezmodia
	P07: {
		starters: [
			spell(
				"Tornade de ténèbres",
				"Swirling Darkness",
				"Ce sort peut être préparé sur des brèches fermées.<br>Lancer : Stabilisez la brèche depuis laquelle ce sort a été lancé.",
			),
		],
		houseTranslation: true,
	},
	// Kel
	P08: {
		starters: [
			entwinedAmethyst,
			gem(
				"Sororitine d'énergie",
				"Trulite of Energy",
				"Gagnez 1 éther.<br>Un allié peut défausser une carte de sa main. S'il le fait, gagnez 1 éther qui ne peut être utilisé que pour acquérir une gemme ou une relique.",
			),
		],
		houseTranslation: true,
	},
	// Cairna
	RAG01: {
		starters: [
			spell(
				"Revigoration",
				"Invigorate",
				"Lancer : Infligez 1 dégât.(ou)Lancer : Reprenez en main un sort de votre défausse.",
			),
		],
		houseTranslation: true,
	},
	// Ohat et Ulgimor
	RAG02: {
		starters: [
			spell(
				"Pluie de charbons",
				"Shower of Coals",
				"<b>Mode Ohat :</b><br>Lancer : Subissez 1 dégât et gagnez 2 éthers.<br><b>Mode Ulgimor :</b><br>Lancer : Infligez 3 dégâts.",
			),
		],
		houseTranslation: true,
	},
	// Lucien
	VDS01: {
		starters: [
			gem(
				"Éclat de soleil",
				"Sun Shard",
				"Gagnez 1 éther.(ou)Gagnez 3 éthers qui ne peuvent être utilisés que pour ouvrir une brèche.",
			),
		],
		houseTranslation: true,
	},
	// Reth
	VDS02: {
		starters: [
			spell(
				"Rose fossilisée",
				"Fossilized Rose",
				"Lancer : Défaussez une carte de votre main. Si vous le faites, acquérez un sort de la réserve coûtant 5 éthers ou moins.(ou)Lancer : Infligez 1 dégât.",
			),
		],
	},
};
