import type { FriendFoe, FriendFoeCard } from "../../types";
import { FORTH_BOX_1 } from "../expansions";

// Ennemis inventés par l'auteur de l'app (boîte non officielle). Équilibrage
// calé à l'œil sur les cartes officielles, pas encore testé en partie.

const card = (name: string, description: string): FriendFoeCard => ({
	name,
	description,
});

export const foes: FriendFoe[] = [
	{
		id: "forth-geolier",
		kind: "foe",
		name: "Le Geôlier",
		abilityTitle: "Mise sous scellés",
		abilityCharge: 5,
		abilityDescription:
			"Le joueur qui a le plus de brèches ouvertes place un Sceau sur 2 de ses brèches ouvertes non scellées.",
		setup: "Placez 6 jetons Sceau à côté du plateau.",
		rule: "On ne peut pas préparer de sort sur une brèche scellée. Un sort déjà préparé y reste et peut toujours être lancé. Pendant sa phase principale, un joueur peut dépenser 3 éthers pour retirer un Sceau d'une de ses brèches. S'il faut placer un Sceau et qu'il n'en reste plus, Gravehold subit 3 dégâts à la place.",
		deck: [
			card(
				"Verrou",
				"Le Geôlier gagne 2 charges.(ou)Un joueur place un Sceau sur une de ses brèches ouvertes.",
			),
			card(
				"Cadenas runique",
				"Chaque joueur qui a au moins une brèche scellée subit 1 dégât. Le Geôlier gagne 1 charge.",
			),
			card("Ronde", "Le Geôlier gagne 1 charge par Sceau en jeu (3 au plus)."),
			card(
				"Mise au cachot",
				"Un joueur défausse un sort préparé ; s'il ne le fait pas, il place un Sceau sur une de ses brèches.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-pie",
		kind: "foe",
		name: "La Pie",
		abilityTitle: "Butin dispersé",
		abilityCharge: 5,
		abilityDescription:
			"Détruisez la carte la plus chère du Butin. Puis Gravehold subit 2 dégâts par carte restante.",
		setup: "Le Butin est une zone au-dessus du plateau.",
		rule: "Pendant sa phase principale, un joueur peut dépenser 2 éthers pour reprendre n'importe quelle carte du Butin dans sa défausse.",
		deck: [
			card(
				"Larcin",
				"Un joueur place dans le Butin une carte de sa main coûtant 3 éthers ou plus. S'il ne peut pas, la Pie gagne 2 charges.",
			),
			card(
				"Vol à la tire",
				"Le joueur qui a le plus de cartes en main en place une au hasard dans le Butin.",
			),
			card(
				"Recel",
				"La Pie gagne 1 charge par carte dans le Butin (3 au plus).",
			),
			card(
				"Fausse piste",
				"La Pie gagne 2 charges.(ou)Un joueur place un de ses sorts préparés dans le Butin.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-carapace",
		kind: "foe",
		name: "La Carapace",
		abilityTitle: "Endurcissement",
		abilityCharge: 5,
		abilityDescription:
			"La némésis gagne 2 Écailles. Si elle en a déjà 4 ou plus, elle regagne 4 points de vie à la place.",
		setup:
			"Placez 10 jetons Écaille à côté du plateau. La némésis gagne 2 Écailles.",
		rule: "Quand un sort ou un effet devrait infliger des dégâts à la némésis et qu'elle a au moins une Écaille, réduisez ces dégâts de 1 et retirez une Écaille. Pendant sa phase principale, un joueur peut dépenser 4 éthers pour retirer une Écaille.",
		deck: [
			card(
				"Mue",
				"La Carapace gagne 2 charges.(ou)La némésis gagne 1 Écaille.",
			),
			card(
				"Durcissement",
				"Un serviteur en jeu regagne 3 points de vie (sans dépasser son maximum). S'il n'y en a aucun, la Carapace gagne 2 charges.",
			),
			card(
				"Plaques d'os",
				"Si la némésis n'a aucune Écaille, elle en gagne 2 ; sinon, la Carapace gagne 1 charge.",
			),
			card(
				"Épines",
				"Gravehold subit 1 dégât par Écaille sur la némésis (4 au plus).",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-tourbillon",
		kind: "foe",
		name: "Le Tourbillon",
		abilityTitle: "Remise à zéro",
		abilityCharge: 5,
		abilityDescription:
			"Le joueur qui a le plus de cartes dans sa défausse la mélange avec sa pioche pour former une nouvelle pioche.",
		deck: [
			card(
				"Remous",
				"Le Tourbillon gagne 2 charges.(ou)Un joueur mélange sa défausse.",
			),
			card(
				"Aspiration",
				"Un joueur défausse les 2 cartes du dessus de sa pioche. Le Tourbillon gagne 1 charge.",
			),
			card(
				"Contre-courant",
				"Un joueur place une carte de sa main sous sa pioche. S'il ne peut pas, le Tourbillon gagne 2 charges.",
			),
			card(
				"Œil du cyclone",
				"Le Tourbillon gagne 1 charge par joueur dont la défausse contient au moins 5 cartes (3 au plus).",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-percepteur",
		kind: "foe",
		name: "Le Percepteur",
		abilityTitle: "Levée d'impôts",
		abilityCharge: 5,
		abilityDescription:
			"Les joueurs choisissent 3 piles différentes de la réserve et placent un jeton Taxe sur chacune.",
		setup: "Placez 8 jetons Taxe à côté du plateau.",
		rule: "Chaque jeton Taxe sur une pile de la réserve augmente de 1 éther le coût des cartes de cette pile. Pendant sa phase principale, un joueur peut dépenser 2 éthers pour retirer un jeton Taxe. S'il faut placer une Taxe et qu'il n'en reste plus, Gravehold subit 2 dégâts à la place.",
		deck: [
			card(
				"Recensement",
				"Le Percepteur gagne 2 charges.(ou)Placez un jeton Taxe sur la pile de gemmes la moins chère.",
			),
			card(
				"Arriérés",
				"Le Percepteur gagne 1 charge par pile taxée (3 au plus).",
			),
			card(
				"Saisie",
				"Un joueur défausse un Cristal de sa main ; s'il ne le fait pas, il subit 2 dégâts.",
			),
			card(
				"Double imposition",
				"Placez un jeton Taxe supplémentaire sur la pile qui en a le plus. S'il n'y a aucune pile taxée, le Percepteur gagne 2 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-silence",
		kind: "foe",
		name: "Le Silence",
		abilityTitle: "Mutisme",
		abilityCharge: 5,
		abilityDescription:
			"Le joueur qui a le plus de charges reçoit un jeton Silence et perd 2 charges. S'il porte déjà un jeton Silence, il subit 3 dégâts à la place.",
		setup: "Placez 4 jetons Silence à côté du plateau.",
		rule: "Un joueur qui porte un jeton Silence ne peut pas activer sa capacité (il continue de gagner des charges). Pendant sa phase principale, il peut dépenser 4 éthers pour retirer son jeton Silence.",
		deck: [
			card(
				"Murmure",
				"Le Silence gagne 2 charges.(ou)Un joueur perd 1 charge.",
			),
			card(
				"Bâillon",
				"Le joueur qui a le plus de charges reçoit un jeton Silence. S'il en a déjà un, le Silence gagne 2 charges.",
			),
			card(
				"Vide sonore",
				"Chaque joueur qui porte un jeton Silence subit 2 dégâts. Puis le Silence gagne 1 charge.",
			),
			card(
				"Étouffement",
				"Un joueur peut perdre 2 charges. S'il ne le fait pas, le Silence gagne 3 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-lien-ecarlate",
		kind: "foe",
		name: "Le Lien Écarlate",
		abilityTitle: "Sang partagé",
		abilityCharge: 5,
		abilityDescription:
			"Déplacez le Lien sur les deux joueurs qui ont le moins de points de vie. Chacun d'eux subit 2 dégâts.",
		setup:
			"Placez la carte Lien entre les deux joueurs qui ont le plus de points de vie. En solo, le Lien relie le joueur et Gravehold.",
		rule: "Chaque fois qu'un élément lié (joueur ou Gravehold) subit des dégâts, l'autre subit 1 dégât.",
		deck: [
			card(
				"Fil rouge",
				"Le Lien gagne 2 charges.(ou)Un joueur lié subit 1 dégât (le Lien en propage 1 à l'autre).",
			),
			card(
				"Communion",
				"Un joueur non lié peut subir 2 dégâts pour prendre la place d'un des joueurs liés. S'il ne le fait pas, le Lien gagne 2 charges.",
			),
			card(
				"Pulsation",
				"Si un joueur lié a 5 points de vie ou moins, le Lien gagne 3 charges ; sinon, il en gagne 1.",
			),
			card(
				"Nœud",
				"Jusqu'au prochain tour du Lien, les dégâts propagés par le Lien passent à 2.",
			),
		],
		extraCards: [
			card("Lien", "Relie deux joueurs, ou le joueur et Gravehold en solo."),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-echo",
		kind: "foe",
		name: "L'Écho",
		abilityTitle: "Retentissement",
		abilityCharge: 6,
		abilityDescription:
			"Résolvez la carte la plus ancienne de la zone Écho, puis placez-la dans la défausse de la némésis.",
		setup: "La zone Écho est une zone au-dessus du plateau.",
		rule: "À chaque tour de la némésis, la première carte Attaque de la némésis défaussée va dans la zone Écho au lieu de sa défausse. La zone contient 2 cartes au plus ; au-delà, la plus ancienne retourne dans la défausse de la némésis.",
		deck: [
			card(
				"Réverbération",
				"L'Écho gagne 2 charges.(ou)Gravehold subit 2 dégâts.",
			),
			card(
				"Résonance",
				"L'Écho gagne 1 charge, plus 1 par carte dans la zone Écho.",
			),
			card(
				"Dissonance",
				"Un joueur peut défausser une carte de sa main coûtant 4 éthers ou plus pour renvoyer une carte de la zone Écho dans la défausse de la némésis. S'il ne le fait pas, l'Écho gagne 2 charges.",
			),
			card(
				"Répétition",
				"Si la zone Écho contient 2 cartes, chaque joueur subit 1 dégât ; sinon, l'Écho gagne 2 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-oubli",
		kind: "foe",
		name: "L'Oubli",
		abilityTitle: "Trou de mémoire",
		abilityCharge: 5,
		abilityDescription:
			"Les 2 joueurs qui ont le plus de cartes en main reçoivent chacun un jeton Oubli (en solo : le joueur en reçoit un et subit 2 dégâts).",
		setup: "Placez 4 jetons Oubli à côté du plateau.",
		rule: "Un joueur qui porte un jeton Oubli pioche une carte de moins à la fin de son tour, puis remet le jeton à côté du plateau.",
		deck: [
			card(
				"Brume",
				"L'Oubli gagne 2 charges.(ou)Un joueur défausse une carte de sa main.",
			),
			card(
				"Amnésie",
				"Un joueur reçoit un jeton Oubli. S'il en porte déjà un, il subit 2 dégâts à la place.",
			),
			card("Léthé", "L'Oubli gagne 1 charge, plus 1 par jeton Oubli en jeu."),
			card(
				"Pensées fuyantes",
				"Un joueur révèle sa main. S'il a au moins 2 cartes de même nom, il en défausse une ; sinon, l'Oubli gagne 2 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-censeur",
		kind: "foe",
		name: "Le Censeur",
		abilityTitle: "Nouvel édit",
		abilityCharge: 5,
		abilityDescription:
			"Changez d'Édit. Puis chaque joueur défausse de sa main une carte du nouveau type interdit, s'il en a une.",
		setup:
			"Mélangez les 3 cartes Édit (Gemmes, Reliques, Sorts) face cachée et révélez-en une : c'est l'Édit actif.",
		rule: "Un joueur qui gagne une carte du type interdit par l'Édit actif subit 2 dégâts. Changer d'Édit : placez l'Édit actif sous les autres et révélez le suivant.",
		deck: [
			card("Proclamation", "Le Censeur gagne 2 charges.(ou)Changez d'Édit."),
			card(
				"Index",
				"Chaque joueur révèle sa main. Le Censeur gagne 1 charge par joueur qui a au moins une carte du type interdit (3 au plus).",
			),
			card(
				"Autodafé",
				"Un joueur détruit une carte du type interdit coûtant 2 éthers ou plus, de sa main ou de sa défausse. S'il ne le fait pas, il subit 2 dégâts.",
			),
			card(
				"Inquisition",
				"Jusqu'au prochain tour du Censeur, les dégâts de l'Édit passent à 3.",
			),
		],
		extraCards: [
			card("Édit : Gemmes", "Gagner une gemme coûte 2 dégâts."),
			card("Édit : Reliques", "Gagner une relique coûte 2 dégâts."),
			card("Édit : Sorts", "Gagner un sort coûte 2 dégâts."),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-maree",
		kind: "foe",
		name: "La Marée",
		abilityTitle: "Reflux",
		abilityCharge: 6,
		abilityDescription:
			"Gravehold subit 2 × M dégâts. Puis baissez la Marée d'un cran (1 au moins).",
		setup:
			"Placez un jeton sur la case 1 de la piste de Marée (cases 1 à 4). Dans les cartes, M est le niveau actuel de la Marée.",
		rule: "Chaque fois que le paquet de la Marée est vide et qu'on le remélange, montez la Marée d'un cran (4 au plus). Pendant sa phase principale, un joueur peut dépenser 5 éthers pour baisser la Marée d'un cran (1 au moins).",
		deck: [
			card("Flux", "La Marée gagne M charges."),
			card("Ressac", "Un joueur subit M dégâts."),
			card(
				"Grande marée",
				"Montez la Marée d'un cran. Si elle est déjà à 4, Gravehold subit 4 dégâts.",
			),
			card("Écume", "La Marée gagne 2 charges.(ou)Un joueur perd M charges."),
		],
		expansion: FORTH_BOX_1,
	},
];
