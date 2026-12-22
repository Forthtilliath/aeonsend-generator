import { describe, expect, test } from "bun:test";
import { allNemeses } from "../data/catalog";
import { frMages as mages } from "../data/fr";
import { allFoes, allFriends } from "../data/friendsFoes";
import { FIFTH_BATTLE_ESCALATIONS } from "../data/story";
import { at } from "../testing/at";
import type { Battle } from "../types";
import {
	fillTemplate,
	friendFoeSentence,
	generateStory,
	joinNames,
	nemesisWithArticle,
	storyBefore,
} from "./story";

const battles = ([1, 2, 3, 4] as const).map(
	(tier) =>
		({
			number: tier,
			tier,
			nemesis: at(allNemeses[tier], 0),
			mages: mages.slice(tier * 2, tier * 2 + 2),
			supply: [],
			remainingResets: 0,
			remainingRerolls: 0,
		}) as Battle,
);

describe("joinNames", () => {
	test("joins names the French way", () => {
		expect(joinNames(["A"])).toBe("A");
		expect(joinNames(["A", "B"])).toBe("A et B");
		expect(joinNames(["A", "B", "C"])).toBe("A, B et C");
	});
});

describe("nemesisWithArticle", () => {
	test("adds the article only when there is one", () => {
		const nemesis = at(allNemeses[1], 0);
		expect(nemesisWithArticle({ ...nemesis, article: "le", name: "X" })).toBe(
			"le X",
		);
		expect(nemesisWithArticle({ ...nemesis, article: undefined })).toBe(
			nemesis.name,
		);
	});
});

describe("fillTemplate", () => {
	test("names the team when it is known", () => {
		const team = mages.slice(0, 2);
		expect(fillTemplate("{mages}", { team })).toBe(
			`${at(team, 0).name} et ${at(team, 1).name}`,
		);
	});

	test("falls back to a generic wording otherwise", () => {
		expect(fillTemplate("{mages} / {mage}", { team: null })).toBe(
			"vos mages / l'un de vos mages",
		);
	});

	test("capitalizes {Nemesis}", () => {
		const nemesis = {
			...at(allNemeses[1], 0),
			article: "la" as const,
			name: "Reine",
		};
		expect(fillTemplate("{Nemesis}", { team: null, nemesis })).toBe("La Reine");
	});
});

describe("generateStory", () => {
	test("has a transition between each battle and no leftover marker", () => {
		const story = generateStory(battles, 1);
		expect(story.transitions.length).toBe(3);
		for (const text of [story.intro, ...story.transitions, story.epilogue]) {
			expect(text).not.toMatch(/\{\w+\}/);
			expect(text.length).toBeGreaterThan(20);
		}
		expect(story.intro).toContain(nemesisWithArticle(at(battles, 0).nemesis));
		expect(at(story.transitions, 2)).toContain(
			nemesisWithArticle(at(battles, 3).nemesis),
		);
	});

	test("the fifth battle of a long campaign has its own escalation", () => {
		const fifth = { ...at(battles, 3), number: 5 } as Battle;
		const story = generateStory([...battles, fifth], 1);
		expect(story.transitions.length).toBe(4);
		expect(
			FIFTH_BATTLE_ESCALATIONS.some((text) =>
				at(story.transitions, 3).includes(text),
			),
		).toBe(true);
	});

	test("never repeats a respite within one campaign", () => {
		const story = generateStory(battles, 2);
		const openings = story.transitions.map((t) => t.split(". ")[1]);
		expect(new Set(openings).size).toBe(openings.length);
	});

	test("the epilogue names the team of the last battle, not the first", () => {
		const [first, last] = [at(battles, 0), at(battles, 3)];
		const epilogues = Array.from(
			{ length: 30 },
			() => generateStory(battles, 2).epilogue,
		);
		for (const mage of first.mages) {
			expect(epilogues.some((e) => e.includes(mage.name))).toBe(false);
		}
		expect(
			epilogues.some((e) => last.mages.every((m) => e.includes(m.name))),
		).toBe(true);
	});
});

describe("ami et ennemi dans l'histoire", () => {
	const friend = at(allFriends, 0);
	const foe = at(allFoes, 0);

	test("nomme l'ami (titre compris) et l'ennemi, en minuscule hors début de phrase", () => {
		for (const number of [1, 2, 3, 4, 5]) {
			const sentence = friendFoeSentence({ number, friend, foe }) ?? "";
			expect(sentence).toContain(`${friend.name} ${friend.title}`);
			expect(sentence).toContain(
				foe.name.charAt(0).toLowerCase() + foe.name.slice(1),
			);
			expect(sentence).not.toMatch(/\{\w+\}/);
		}
	});

	test("même tirage, même phrase ; rien sans ami ou sans ennemi", () => {
		expect(friendFoeSentence({ number: 1, friend, foe })).toBe(
			friendFoeSentence({ number: 1, friend, foe }),
		);
		expect(friendFoeSentence({ number: 1, friend })).toBeNull();
		expect(friendFoeSentence({ number: 1, foe })).toBeNull();
	});

	test("ajoutée au prologue et aux transitions, qui restent sinon intactes", () => {
		const story = {
			intro: "Début.",
			transitions: ["Suite."],
			epilogue: "Fin.",
		};
		const withFriends = battles
			.slice(0, 2)
			.map((battle) => ({ ...battle, friend, foe }));
		expect(storyBefore({ battles: withFriends, story }, 0)).toStartWith(
			"Début. ",
		);
		expect(storyBefore({ battles: withFriends, story }, 1)).toStartWith(
			"Suite. ",
		);
		expect(storyBefore({ battles: battles.slice(0, 2), story }, 1)).toBe(
			"Suite.",
		);
		expect(storyBefore({ battles: withFriends, story }, 2)).toBeUndefined();
	});
});
