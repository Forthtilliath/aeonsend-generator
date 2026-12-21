import type { FriendFoe, FriendFoeCard } from "../../types";
import { FORTH_BOX_1 } from "../expansions";

// Amis inventés par l'auteur de l'app (boîte non officielle). Équilibrage
// calé à l'œil sur les cartes officielles, pas encore testé en partie.

const card = (name: string, description: string): FriendFoeCard => ({
	name,
	description,
});

export const friends: FriendFoe[] = [
	{
		id: "forth-orsolya",
		kind: "friend",
		name: "Orsolya",
		title: "la Gardienne des Brèches",
		abilityTitle: "Ouvrir les brèches",
		abilityCharge: 5,
		abilityDescription:
			"Un joueur ouvre une de ses brèches fermées. Si elles sont déjà toutes ouvertes, il prépare jusqu'à 2 sorts de sa défausse sur des brèches vides.",
		deck: [
			card(
				"Ancrage",
				"Orsolya gagne 2 charges.(ou)Un joueur stabilise une de ses brèches.",
			),
			card(
				"Fissure guidée",
				"Un joueur peut déplacer un sort préparé vers une autre de ses brèches ouvertes. Puis Orsolya gagne 1 charge.",
			),
			card(
				"Faisceau",
				"Un joueur lance un sort préparé sur une brèche II, III ou IV ; ce sort inflige 1 dégât supplémentaire.(ou)Orsolya gagne 2 charges.",
			),
			card(
				"Veille",
				"Orsolya gagne 1 charge par joueur qui a au moins 3 brèches ouvertes (3 au plus).",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-ivo",
		kind: "friend",
		name: "Ivo",
		title: "le Devin",
		abilityTitle: "Lire le destin",
		abilityCharge: 5,
		abilityDescription:
			"Regardez les 3 cartes du dessus du paquet de la némésis. Placez-en une sous le paquet et remettez les autres dans l'ordre de votre choix.",
		deck: [
			card(
				"Présage",
				"Révélez la carte du dessus du paquet de la némésis. Si c'est un serviteur, Ivo gagne 3 charges ; sinon, il en gagne 1.",
			),
			card(
				"Lecture des cendres",
				"Ivo gagne 2 charges.(ou)Ajoutez 1 jeton Pouvoir à un pouvoir en jeu.",
			),
			card(
				"Vision partagée",
				"Un joueur regarde les 2 cartes du dessus de sa pioche, en défausse autant qu'il veut et remet le reste.(ou)Ivo gagne 2 charges.",
			),
			card(
				"Destin détourné",
				"Regardez la carte du dessus du paquet de la némésis. Vous pouvez la placer sous le paquet ; si vous le faites, Gravehold subit 2 dégâts.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-kesh",
		kind: "friend",
		name: "Kesh",
		title: "la Traqueuse",
		abilityTitle: "Mise à mort",
		abilityCharge: 6,
		abilityDescription:
			"Infligez 5 dégâts à la némésis ou à un serviteur. Puis un joueur pioche une carte.",
		rule: "Chaque fois qu'un joueur vainc un serviteur, Kesh gagne 2 charges.",
		deck: [
			card(
				"Pister",
				"Kesh gagne 2 charges.(ou)Infligez 2 dégâts à un serviteur.",
			),
			card(
				"Piège",
				"Jusqu'au prochain tour de Kesh, le prochain serviteur qui entre en jeu subit 3 dégâts.",
			),
			card(
				"Curée",
				"S'il n'y a aucun serviteur en jeu, Kesh gagne 3 charges ; sinon, infligez 2 dégâts à un serviteur.",
			),
			card(
				"Marque du chasseur",
				"Jusqu'à la fin de son prochain tour, les sorts d'un joueur infligent 1 dégât supplémentaire aux serviteurs. Puis Kesh gagne 1 charge.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-bertil",
		kind: "friend",
		name: "Bertil",
		title: "le Changeur",
		abilityTitle: "Faire fructifier",
		abilityCharge: 5,
		abilityDescription:
			"Doublez le nombre de jetons dans le Coffre (8 au plus).",
		setup:
			"Le Coffre est une zone au-dessus du plateau, qui contient des jetons éther.",
		rule: "Pendant sa phase principale, un joueur peut placer de l'éther non dépensé dans le Coffre (1 jeton par éther). Il peut aussi prendre des jetons du Coffre : chacun vaut 1 éther, utilisable seulement pour gagner des cartes (pas pour acheter des charges ni stabiliser ou ouvrir une brèche). Le Coffre contient 8 jetons au plus.",
		deck: [
			card(
				"Placement",
				"Bertil gagne 2 charges.(ou)Ajoutez 1 jeton au Coffre.",
			),
			card(
				"Prêt sur gage",
				"Un joueur peut détruire une carte de sa main ; ajoutez au Coffre autant de jetons que son coût moins 1.(ou)Bertil gagne 1 charge.",
			),
			card(
				"Intérêts",
				"Bertil gagne 1 charge par tranche de 2 jetons dans le Coffre (3 au plus).",
			),
			card(
				"Change",
				"Un joueur peut détruire un Cristal de sa main ou de sa défausse ; ajoutez 2 jetons au Coffre.(ou)Bertil gagne 2 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-nell",
		kind: "friend",
		name: "Nell",
		title: "la Messagère",
		abilityTitle: "Échange de cartes",
		abilityCharge: 4,
		abilityDescription:
			"Un joueur donne jusqu'à 3 cartes de sa main à un autre joueur, qui les met dans sa main. Ces cartes font désormais partie du paquet du joueur qui les reçoit.",
		deck: [
			card(
				"Courrier",
				"Nell gagne 2 charges.(ou)Un joueur place une carte de sa défausse dans la défausse d'un autre joueur.",
			),
			card(
				"Pli urgent",
				"Un joueur donne une carte de sa main à un autre joueur, qui la met dans sa main. Puis Nell gagne 1 charge.",
			),
			card(
				"Relais",
				"Un joueur donne un de ses sorts préparés à un autre joueur, qui le prépare sur une de ses brèches ouvertes vides.(ou)Nell gagne 2 charges.",
			),
			card(
				"Réseau",
				"Chaque joueur peut défausser une carte de sa main pour piocher une carte. Puis Nell gagne 1 charge.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-ysolde",
		kind: "friend",
		name: "Ysolde",
		title: "la Mentore",
		abilityTitle: "Élan",
		abilityCharge: 6,
		abilityDescription:
			"Un joueur gagne 2 charges. S'il a alors assez de charges pour sa capacité, il peut l'activer immédiatement, même hors de son tour.",
		deck: [
			card("Leçon", "Ysolde gagne 2 charges.(ou)Un joueur gagne 1 charge."),
			card(
				"Méditation",
				"Le joueur qui a le moins de charges gagne 1 charge. Ysolde gagne 1 charge.",
			),
			card(
				"Transmission",
				"Un joueur peut perdre jusqu'à 2 charges ; un autre joueur gagne autant de charges. Puis Ysolde gagne 1 charge.",
			),
			card(
				"Examen",
				"Ysolde gagne 1 charge par joueur dont la capacité est chargée (3 au plus).",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-oren",
		kind: "friend",
		name: "Oren",
		title: "le Passeur",
		abilityTitle: "Second souffle",
		abilityCharge: 6,
		abilityDescription:
			"Le joueur qui a le moins de points de vie (même épuisé) gagne 3 points de vie et pioche 2 cartes. Jusqu'à la fin de son prochain tour, ses sorts infligent 2 dégâts supplémentaires.",
		rule: "Chaque fois qu'un joueur tombe à 4 points de vie ou moins, Oren gagne 2 charges. Chaque fois qu'un joueur est épuisé, Oren gagne 3 charges.",
		deck: [
			card(
				"Veillée",
				"Oren gagne 2 charges.(ou)Le joueur qui a le moins de points de vie gagne 1 point de vie.",
			),
			card(
				"Dernier souffle",
				"Le joueur qui a le moins de points de vie pioche une carte. S'il a 4 points de vie ou moins, Oren gagne 2 charges.",
			),
			card(
				"Rempart des âmes",
				"Jusqu'au prochain tour d'Oren, la prochaine fois qu'un joueur devrait être épuisé, il reste à 1 point de vie à la place.",
			),
			card(
				"Rite du passage",
				"Un joueur peut subir 2 dégâts ; s'il le fait, Oren gagne 3 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-tamsin",
		kind: "friend",
		name: "Tamsin",
		title: "la Dresseuse",
		abilityTitle: "Appel du Griffon",
		abilityCharge: 5,
		abilityDescription:
			"Si le Griffon n'est pas en jeu, mettez-le en jeu. Sinon, il inflige 4 dégâts à la némésis ou à un serviteur.",
		setup: "Placez le Griffon (6 points de vie) à côté du plateau, hors jeu.",
		rule: "Le Griffon n'est ni un joueur ni un allié. Quand il est en jeu et qu'un joueur ou Gravehold devrait subir des dégâts, un joueur peut les faire subir au Griffon à la place. Quand le Griffon tombe à 0 point de vie, il retourne à côté du plateau avec 6 points de vie.",
		deck: [
			card(
				"Sifflet",
				"Tamsin gagne 2 charges.(ou)Le Griffon regagne 2 points de vie.",
			),
			card(
				"Attaque en piqué",
				"Si le Griffon est en jeu, il inflige 2 dégâts à la némésis ou à un serviteur ; sinon, Tamsin gagne 2 charges.",
			),
			card(
				"Garde rapprochée",
				"Jusqu'au prochain tour de Tamsin, les dégâts subis par le Griffon sont réduits de 1.",
			),
			card(
				"Friandise",
				"Un joueur peut défausser une carte de sa main ; s'il le fait, Tamsin gagne 3 charges.",
			),
		],
		extraCards: [
			card(
				"Griffon",
				"6 points de vie. Encaisse les dégâts à la place d'un joueur ou de Gravehold.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-gorm",
		kind: "friend",
		name: "Gorm",
		title: "le Bâtisseur",
		abilityTitle: "Fortifier",
		abilityCharge: 5,
		abilityDescription: "Placez 3 Remparts sur Gravehold (6 en jeu au plus).",
		setup: "Placez 6 jetons Rempart à côté du plateau.",
		rule: "Quand Gravehold devrait subir des dégâts et qu'il a au moins un Rempart, retirez un Rempart (remis à côté du plateau) et réduisez ces dégâts de 2.",
		deck: [
			card(
				"Fondations",
				"Gorm gagne 2 charges.(ou)Placez 1 Rempart sur Gravehold.",
			),
			card(
				"Corvée",
				"Un joueur peut défausser une carte de sa main ; s'il le fait, placez 1 Rempart sur Gravehold et Gorm gagne 1 charge.",
			),
			card(
				"Inspection",
				"Gorm gagne 1 charge par Rempart qui n'est pas sur Gravehold (3 au plus).",
			),
			card(
				"Contrefort",
				"Jusqu'au prochain tour de Gorm, chaque Rempart retiré réduit les dégâts de 3 au lieu de 2.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-mireille",
		kind: "friend",
		name: "Mireille",
		title: "la Fossoyeuse",
		abilityTitle: "Exhumation",
		abilityCharge: 5,
		abilityDescription:
			"Un joueur gagne une carte de la Fosse et la met dans sa main.",
		setup: "La Fosse est une zone au-dessus du plateau.",
		rule: "Quand une carte de la réserve ou une carte de départ d'un joueur est détruite (par un joueur, la némésis ou un ennemi), placez-la dans la Fosse au lieu de la retirer de la partie. Les autres cartes (malédictions, cartes de la némésis…) sont détruites normalement.",
		deck: [
			card(
				"Exhumer",
				"Mireille gagne 2 charges.(ou)Un joueur gagne une carte de la Fosse coûtant 3 éthers ou moins et la place dans sa défausse.",
			),
			card(
				"Fouille",
				"Un joueur peut détruire une carte de sa main (elle va dans la Fosse). Puis Mireille gagne 1 charge.",
			),
			card(
				"Ossuaire",
				"Mireille gagne 1 charge par tranche de 3 cartes dans la Fosse (3 au plus).",
			),
			card(
				"Reliquaire",
				"Un joueur place une relique de la Fosse sur sa pioche. S'il n'y en a aucune, Mireille gagne 2 charges.",
			),
		],
		expansion: FORTH_BOX_1,
	},
	{
		id: "forth-aube",
		kind: "friend",
		name: "Aube",
		title: "la Purificatrice",
		abilityTitle: "Purification",
		abilityCharge: 5,
		abilityDescription:
			"Un joueur détruit jusqu'à 2 cartes de sa main ou de sa défausse données par la némésis ou un ennemi. Puis il retire un jeton posé par la némésis ou un ennemi (jeton Némésis, Sceau, Silence, Oubli…).",
		rule: "Chaque fois qu'un joueur gagne une carte donnée par la némésis ou un ennemi (malédiction, Éclat maudit, Choc…), Aube gagne 1 charge.",
		deck: [
			card(
				"Ablution",
				"Aube gagne 2 charges.(ou)Un joueur place sous sa pioche une carte de sa main donnée par la némésis ou un ennemi.",
			),
			card(
				"Encens",
				"Un joueur peut détruire une Étincelle ou un Cristal de sa main. Puis Aube gagne 1 charge.",
			),
			card(
				"Aura sacrée",
				"Jusqu'au prochain tour d'Aube, la prochaine carte qu'un joueur devrait gagner de la némésis ou d'un ennemi est détruite à la place.",
			),
			card(
				"Vigile",
				"Aube gagne 1 charge par joueur qui porte un jeton posé par la némésis ou un ennemi (3 au plus).",
			),
		],
		expansion: FORTH_BOX_1,
	},
];
