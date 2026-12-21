import { shuffle } from "@forthtilliath/ts-kit";
import { LONG_CAMPAIGN_LENGTH } from "../data/campaign";
import {
	ARRIVALS,
	DEFEATS,
	EPILOGUES,
	ESCALATIONS,
	FIFTH_BATTLE_ESCALATIONS,
	FRIEND_FOE_LINES,
	INTROS,
	RESPITES,
} from "../data/story";
import type { Battle, Expedition, Mage, Nemesis, Story } from "../types";
import { pickRandomItem, type Random, secureRandom } from "./helpers";

const capitalize = (text: string): string =>
	text.charAt(0).toUpperCase() + text.slice(1);

const lowerFirst = (text: string): string =>
	text.charAt(0).toLowerCase() + text.slice(1);

export const nemesisWithArticle = (nemesis: Nemesis): string =>
	nemesis.article ? `${nemesis.article} ${nemesis.name}` : nemesis.name;

const namesList = new Intl.ListFormat("fr", { type: "conjunction" });

/** Liste « A, B et C » à la française. */
export const joinNames = (names: string[]): string => namesList.format(names);

interface StoryContext {
	nemesis?: Nemesis;
	previous?: Nemesis;
	/** Équipe connue (aucun mage en trop au tirage), sinon `null`. */
	team: Mage[] | null;
}

export const fillTemplate = (
	template: string,
	ctx: StoryContext,
	random: Random = secureRandom,
): string => {
	const values = new Map<string, string>([
		["mages", ctx.team ? joinNames(ctx.team.map((m) => m.name)) : "vos mages"],
		[
			"mage",
			ctx.team ? pickRandomItem(ctx.team, random).name : "l'un de vos mages",
		],
	]);
	if (ctx.nemesis) {
		const nemesis = nemesisWithArticle(ctx.nemesis);
		values.set("nemesis", nemesis);
		values.set("Nemesis", capitalize(nemesis));
		values.set("desc", lowerFirst(ctx.nemesis.description));
	}
	if (ctx.previous) {
		const previous = nemesisWithArticle(ctx.previous);
		values.set("previous", previous);
		values.set("Previous", capitalize(previous));
	}
	return template.replace(
		/\{(\w+)\}/g,
		(match, key: string) => values.get(key) ?? match,
	);
};

/**
 * Tirage sans remise : une même phrase ne revient pas deux fois dans une
 * histoire tant que son groupe n'est pas épuisé.
 */
const createPicker = (random: Random) => {
	const decks = new Map<string[], string[]>();
	return (templates: string[], ctx: StoryContext): string => {
		let deck = decks.get(templates);
		if (!deck || deck.length === 0) {
			deck = shuffle(templates, random);
			decks.set(templates, deck);
		}
		const template = deck.pop();
		if (template === undefined) {
			throw new Error("createPicker: cannot pick from an empty template group");
		}
		return fillTemplate(template, ctx, random);
	};
};

/** Index stable (même tirage → même phrase), sans hasard enregistré. */
const stableIndex = (key: string, length: number): number =>
	[...key].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0) % length;

/**
 * Phrase sur l'ami et l'ennemi de l'affrontement, ou `null` s'il en manque un.
 * Calculée à l'affichage et non enregistrée avec l'histoire : elle suit une
 * relance de l'ami ou de l'ennemi sans changer le reste du récit.
 */
export const friendFoeSentence = ({
	number,
	friend,
	foe,
}: Pick<Battle, "number" | "friend" | "foe">): string | null => {
	if (!friend || !foe) return null;
	const template =
		FRIEND_FOE_LINES[
			stableIndex(`${friend.id}|${foe.id}|${number}`, FRIEND_FOE_LINES.length)
		] ?? "";
	const friendName = friend.title
		? `${friend.name} ${friend.title}`
		: friend.name;
	const values = new Map([
		["friend", friendName],
		["Friend", capitalize(friendName)],
		["foe", lowerFirst(foe.name)],
	]);
	return template.replace(
		/\{(\w+)\}/g,
		(match, key: string) => values.get(key) ?? match,
	);
};

/**
 * Texte affiché avant l'affrontement d'index `index` : le prologue pour le
 * premier, sinon sa transition, suivis de la phrase sur l'ami et l'ennemi.
 */
export const storyBefore = (
	{ battles, story }: Pick<Expedition, "battles" | "story">,
	index: number,
): string | undefined => {
	const base = index === 0 ? story.intro : story.transitions[index - 1];
	const battle = battles[index];
	if (!base || !battle) return base;
	const extra = friendFoeSentence(battle);
	return extra ? `${base} ${extra}` : base;
};

/**
 * Génère une courte histoire : une introduction menant au premier affrontement,
 * une transition avant chacun des suivants, et un épilogue. Les mages étant
 * tirés à chaque affrontement, chaque phrase nomme l'équipe de celui qu'elle
 * évoque (la victoire passée ou le combat à venir).
 */
export const generateStory = (
	battles: Battle[],
	numPlayers: number,
	random: Random = secureRandom,
): Story => {
	const pick = createPicker(random);
	const teamOf = (battle: Battle): Mage[] | null =>
		battle.mages.length === numPlayers ? battle.mages : null;
	const [first, ...rest] = battles;
	if (!first) throw new Error("generateStory: no battle to tell");
	const last = rest.at(-1) ?? first;

	const intro = [
		pick(INTROS, { team: teamOf(first) }),
		pick(ARRIVALS, { team: teamOf(first), nemesis: first.nemesis }),
	].join(" ");

	const transitions: string[] = [];
	let previous = first;
	for (const battle of rest) {
		const past = {
			team: teamOf(previous),
			nemesis: battle.nemesis,
			previous: previous.nemesis,
		};
		const coming = { ...past, team: teamOf(battle) };
		transitions.push(
			[
				pick(DEFEATS, past),
				pick(RESPITES, past),
				pick(
					battle.number === LONG_CAMPAIGN_LENGTH
						? FIFTH_BATTLE_ESCALATIONS
						: ESCALATIONS[battle.tier],
					coming,
				),
				pick(ARRIVALS, coming),
			].join(" "),
		);
		previous = battle;
	}

	const epilogue = pick(EPILOGUES, {
		team: teamOf(last),
		nemesis: last.nemesis,
	});

	return { intro, transitions, epilogue };
};
