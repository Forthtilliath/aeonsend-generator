import { formatFileTimestamp } from "@forthtilliath/ts-kit";
import type { Battle, Expedition, FriendFoe } from "../types";
import {
	formatCardCost,
	formatNemesisLife,
	getTypeLabel,
	plural,
} from "./helpers";
import { RESULT_LABELS } from "./history";
import { revealedBattleCount } from "./reveal";
import { storyBefore } from "./story";

const RULE = "=".repeat(63);

const friendFoeLine = (label: string, item: FriendFoe): string =>
	`${label} : ${item.title ? `${item.name}, ${item.title}` : item.name} - ${item.abilityTitle} (${item.abilityCharge} charges)`;

/** Ami et ennemi tirés, quand le réglage est actif. */
const friendFoeLines = ({ friend, foe }: Battle): string[] =>
	friend || foe
		? [
				"",
				...(friend ? [friendFoeLine("AMI", friend)] : []),
				...(foe ? [friendFoeLine("ENNEMI", foe)] : []),
			]
		: [];

export const buildExpeditionText = (expedition: Expedition): string => {
	const { battles, numPlayers, story } = expedition;
	const title =
		battles.length > 1
			? `CAMPAGNE DE ${battles.length} AFFRONTEMENTS`
			: "AFFRONTEMENT UNIQUE";

	const lines = [
		`AEON'S END - ${title}`,
		RULE,
		"",
		`${numPlayers} ${plural(numPlayers, "joueur")}`,
		"",
		storyBefore(expedition, 0) ?? story.intro,
	];

	// Campagne pas à pas : la suite cachée à l'écran l'est aussi dans le fichier.
	const revealed = revealedBattleCount(battles);
	const hidden = battles.length - revealed;

	battles.slice(0, revealed).forEach((battle, idx) => {
		const transition = idx > 0 ? storyBefore(expedition, idx) : undefined;
		if (transition) lines.push("", transition);
		lines.push(
			"",
			RULE,
			`  AFFRONTEMENT ${battle.number} (palier ${battle.tier}) : ${battle.nemesis.name.toUpperCase()}`,
			RULE,
			"",
			battle.nemesis.description,
			`Difficulté : ${battle.nemesis.difficulty} | Vie : ${formatNemesisLife(battle.nemesis)}`,
			...(battle.result ? [`Issue : ${RESULT_LABELS[battle.result]}`] : []),
			"",
			`MAGES (${battle.mages.length} ${plural(battle.mages.length, "tiré")}) :`,
			...battle.mages.map(
				(m) =>
					`  - ${m.name} (${m.title})${battle.team?.includes(m.id) ? " [retenu]" : ""}`,
			),
			...friendFoeLines(battle),
			"",
			"MARCHÉ :",
			...battle.supply.map(
				(c) =>
					`  - ${c.name} - ${formatCardCost(c)} Éther (${getTypeLabel(c.type)})`,
			),
		);
	});

	lines.push(
		"",
		RULE,
		"",
		hidden > 0
			? `Suite cachée jusqu'à la victoire : encore ${hidden} ${plural(hidden, "affrontement")} ${plural(hidden, "caché")}.`
			: story.epilogue,
		"",
	);
	return lines.join("\n");
};

/** Nom du fichier exporté, horodaté pour ne pas écraser un export précédent. */
export const expeditionFileName = (
	expedition: Expedition,
	date = new Date(),
): string =>
	`aeons-end-${expedition.battles.length > 1 ? "campagne" : "affrontement"}-${formatFileTimestamp(date)}.txt`;
