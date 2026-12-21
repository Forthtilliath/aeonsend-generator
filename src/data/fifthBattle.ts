// Némésis pouvant être le boss du 5e affrontement (vague 9, Beyond the Breach),
// d'après la section « Battle 5 » de https://aeonsend.wiki.gg/wiki/Randomizer
// (19 cartes de tirage, relevées le 2026-12-21). Chacune garde son palier ; les
// règles supplémentaires de sa carte de tirage (cartes de base améliorées,
// trésors) ne sont pas gérées par l'app. Un test vérifie que chaque id existe.

export const FIFTH_BATTLE_NEMESIS_IDS: readonly string[] = [
	"spectre-absorbant", // Absorbing Wraith
	"arachnos", // Arachnos
	"seigneur-de-la-desolation", // Blight Lord
	"reine-carapace", // Carapace Queen
	"coeur-de-la-corruption", // Corruption's Core
	"masque-tordu-beyond-the-breach", // Crooked Mask (Beyond the Breach)
	"deathmind", // Deathmind
	"fortress", // Fortress
	"fountain-of-souls", // Fountain of Souls
	"gate-witch", // Gate Witch
	"griefweaver", // Griefweaver
	"knight-of-shackles", // Knight of Shackles
	"mist-revealed", // Mist Revealed
	"necroswarm", // Necroswarm
	"vin-le-saccageur", // Rampaging Vin
	"declin-sans-fin", // The Endless Decay
	"sans-age", // The Timeless
	"the-wrath", // The Wrath
	"xaxos-ascended", // Xaxos: Ascended
];
