import type { FriendFoe } from "../../types";
import { card } from "./helpers";

// Amis et ennemis de la vague 9 (Beyond the Breach, The Surface, The
// Returned) : traduction maison d'après
// https://aeonsend.wiki.gg/wiki/Friends_and_Foes (vérifié le 2026-12-21).
// Rangés par boîte (ordre de EXPANSION_WAVES) : un test vérifie cet ordre.

export const friends: FriendFoe[] = [
	// Beyond the Breach
	{
		id: "dai-the-youth",
		kind: "friend",
		name: "Dai",
		nameEn: "Dai, the Youth",
		title: "le Jeune",
		abilityTitle: "Raffiner",
		abilityCharge: 4,
		abilityDescription:
			"Un joueur détruit une carte de sa main ou de sa défausse. Si c'était une relique, il gagne une carte de la réserve coûtant jusqu'à 3 éthers de plus ; sinon, jusqu'à 2 éthers de plus. Il la place dans sa main.",
		deck: [
			card("Gagner du temps", "Buy Time"),
			card("Se préparer au combat", "Prepare for Battle"),
			card("Prompt rétablissement", "Quick Recovery"),
			card("Partir en éclaireur", "Scout Ahead"),
		],
		expansion: "Beyond the Breach",
	},
	{
		id: "lash-the-dreamer",
		kind: "friend",
		name: "Lash",
		nameEn: "Lash, the Dreamer",
		title: "le Rêveur",
		abilityTitle: "Inspiration",
		abilityCharge: 5,
		abilityDescription:
			"Mélangez dans le paquet d'ordre du tour la carte d'ordre du tour d'un joueur, prise dans la défausse d'ordre du tour.(ou)Lash gagne 4 charges.",
		deck: [
			card("Sens du danger", "Danger Sense"),
			card("Instant de répit", "Moment's Respite"),
			card("Travail d'équipe", "Teamwork"),
			card("Coup du sort", "Twist of Fate"),
		],
		expansion: "Beyond the Breach",
	},
	{
		id: "qu-the-rift-walker",
		kind: "friend",
		name: "Qu",
		nameEn: "Qu, the Rift Walker",
		title: "l'Arpenteuse des failles",
		abilityTitle: "Conduction du vide",
		abilityCharge: 4,
		abilityDescription:
			"Un joueur place la carte Bâtisseur/Destructeur sur son plateau.",
		setup:
			"Placez la carte Bâtisseur/Destructeur à côté du plateau, face Bâtisseur visible.",
		deck: [
			card("Miroir d'essence", "Essence Mirror"),
			card("Schisme du destin", "Fate Schism"),
			card("Destinée tordue", "Twisted Destiny"),
			card("Onde du vide", "Void Ripple"),
		],
		extraCards: [card("Bâtisseur/Destructeur", "Builder/Destroyer")],
		expansion: "Beyond the Breach",
	},
	// The Surface
	{
		id: "sahala-the-apprentice",
		kind: "friend",
		name: "Sahala",
		nameEn: "Sahala, the Apprentice",
		title: "l'Apprentie",
		abilityTitle: "Infusion stellaire",
		abilityCharge: 4,
		abilityDescription:
			"Attachez une Griffe temporelle à une brèche d'un joueur qui n'en a pas.(ou)Un joueur lance deux fois un sort préparé sur une brèche à laquelle une relique est attachée.",
		setup:
			"Placez la pile des 5 Griffes temporelles à côté du plateau : seule la capacité de Sahala permet d'en gagner.",
		deck: [
			card("Fission", "Fission"),
			card("Distorsion galactique", "Galaxy Warp"),
			card("Étoile guide", "Guiding Star"),
			card("Éclat de nova", "Nova Burst"),
		],
		extraCards: [card("Griffe temporelle", "Temporal Claw")],
		expansion: "The Surface",
	},
	// The Returned
	{
		id: "grimoire-the-archive",
		kind: "friend",
		name: "Grimoire",
		nameEn: "Grimoire, the Archive",
		title: "l'Archive",
		abilityTitle: "Embrasement",
		abilityCharge: 6,
		abilityDescription:
			"Un joueur développe une Formule. Puis un joueur reprend en main un sort de sa défausse. Puis un joueur prépare un sort de sa main sur une brèche ouverte ou fermée.",
		setup:
			"Placez le paquet Formule face cachée à côté du plateau, carte du dessus révélée : 2 exemplaires de chaque sort à 7 éthers et 1 de chaque sort à 8 éthers.",
		rule: "Les joueurs peuvent développer la carte du dessus du paquet Formule. Ce paquet ne fait pas partie de la réserve : on ne peut pas y gagner de carte directement.",
		deck: [
			card("Savoir ancien", "Ancient Knowledge"),
			card("Sagesse arcanique", "Arcane Wisdom"),
			card("Étude", "Study (Grimoire)"),
			card("Tourner la page", "Turn the Page"),
		],
		extraCards: [
			card("Vide dévorant (Grimoire)", "Consuming Void (Grimoire)"),
			card(
				"Faux de Désintégration (Grimoire)",
				"Disintegrating Scythe (Grimoire)",
			),
			card("Équilibre (Grimoire)", "Equilibrium (Grimoire)"),
			card("Brasier Monstrueux (Grimoire)", "Monstrous Inferno (Grimoire)"),
			card("Radiance (Grimoire)", "Radiance (Grimoire)"),
		],
		expansion: "The Returned",
	},
];

export const foes: FriendFoe[] = [
	// Beyond the Breach
	{
		id: "creeping-dark",
		kind: "foe",
		name: "Les Ténèbres rampantes",
		nameEn: "Creeping Dark",
		abilityTitle: "Les ombres s'allongent",
		abilityCharge: 4,
		abilityDescription:
			"Retirez 1 jeton Pouvoir de l'Ombre envahissante, 2 fois. Puis les Ténèbres rampantes gagnent 1 jeton Némésis.",
		setup:
			"Mettez en jeu l'Ombre envahissante avec 7/8/9/11 jetons Pouvoir à 1/2/3/4 joueurs. Les Ténèbres rampantes gagnent 1 jeton Némésis.",
		rule: "Pendant sa phase principale, un joueur peut dépenser 5 éthers pour retirer 1 jeton Némésis des Ténèbres rampantes.",
		deck: [
			card("Absorption de lumière", "Light Drain"),
			card("Plongée", "Plunge"),
			card("Flaque de ténèbres", "Pooling Black"),
			card("Étouffer", "Snuff Out"),
		],
		extraCards: [card("Ombre envahissante", "Spreading Shadow")],
		expansion: "Beyond the Breach",
	},
	{
		id: "the-anomaly",
		kind: "foe",
		name: "L'Anomalie",
		nameEn: "The Anomaly",
		abilityTitle: "Paradoxe",
		abilityCharge: 6,
		abilityDescription:
			"Révélez les 2 premières cartes du paquet de la némésis. Mettez en jeu un serviteur ou un pouvoir révélé, et replacez les autres dans l'ordre de votre choix. Si aucun serviteur ni pouvoir n'est révélé, l'Anomalie gagne 4 charges.",
		deck: [
			card("Rupture d'existence", "Existence Rupture"),
			card("Faille fracturée", "Fractured Rift"),
			card("Distorsion du réel", "Reality Warp"),
			card("Siphon temporel", "Time Siphon"),
		],
		expansion: "Beyond the Breach",
	},
	{
		id: "the-hunger",
		kind: "foe",
		name: "La Faim",
		nameEn: "The Hunger",
		abilityTitle: "Festin du glouton",
		abilityCharge: 3,
		abilityDescription:
			"Détruisez une carte de la pile de la réserve qui a le moins de cartes, 3 fois. Puis piochez une Vrille.",
		setup:
			"Mélangez les Vrilles face cachée : elles forment le paquet Vrille, au-dessus du plateau. Détruisez 2 cartes de chaque pile de gemmes de la réserve.<br><small><i>Errata : ignorez la ligne du plateau qui détruit des cartes selon le nombre de joueurs.</i></small>",
		rule: "Quand une Vrille est défaussée du jeu, placez-la sous le paquet Vrille. Tant que 2 piles de la réserve au plus sont vides, la Faim est en sommeil.",
		deck: [
			card("Mordre", "Bite"),
			card("Mâcher", "Chew"),
			card("Grignoter", "Munch"),
			card("Avaler", "Swallow"),
		],
		extraCards: [
			card("Vrille enroulée", "Coiled Tendril"),
			card("Vrille fauchante", "Swiping Tendril"),
			card("Vrille tordue", "Twisting Tendril"),
		],
		expansion: "Beyond the Breach",
	},
	// The Surface
	{
		id: "the-mask",
		kind: "foe",
		name: "Le Masque",
		nameEn: "The Mask",
		abilityTitle: "Payer son dû",
		abilityCharge: 5,
		abilityDescription:
			"Un joueur perd un jeton Némésis et inflige 4 dégâts à la némésis, puis il pioche et résout la première carte du paquet de la némésis.(ou)Un joueur gagne un jeton Némésis, 2 fois.",
		setup:
			"À 1/2/3/4 joueurs, 0/0/1/2 joueurs gagnent un jeton Némésis et un jeton éther.",
		rule: "Quand un joueur devrait gagner un 2e jeton Némésis (3e en solo intégral), il subit 10 dégâts à la place.",
		deck: [
			card("Baiser de la corruption", "Corruption's Kiss"),
			card("Pacte du diable", "Devil's Bargain"),
			card("Régler la note", "Pay the Piper"),
			card("Promesses empoisonnées", "Poisonous Promises"),
		],
		expansion: "The Surface",
	},
	// The Returned
	{
		id: "jeweled-wrath",
		kind: "foe",
		name: "La Colère sertie",
		nameEn: "Jeweled Wrath",
		abilityTitle: "Pourriture sertie",
		abilityCharge: 5,
		abilityDescription:
			"Un joueur subit 2 dégâts, gagne 2 Éclats maudits du paquet Malédiction et les place sur sa pioche.",
		setup: "Ajoutez 6 Éclats maudits au paquet Malédiction.",
		deck: [
			card("Corroder", "Corrode"),
			card("Incruster", "Encrust"),
			card("Rouiller", "Rust"),
			card("Éclater", "Splinter"),
		],
		extraCards: [card("Éclat maudit", "Cursed Shard")],
		expansion: "The Returned",
	},
];
