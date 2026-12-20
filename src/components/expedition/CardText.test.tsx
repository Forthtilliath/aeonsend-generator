import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import type { Card } from "../../types";
import { CARD_KEYWORDS } from "../../utils/cardText";
import { CardText } from "./CardText";

const renderText = (
	description: string,
	keyword?: Card["keyword"],
): HTMLElement =>
	render(<CardText card={{ description, keyword }} />).container
		.firstElementChild as HTMLElement;

describe("CardText", () => {
	test("éther avec nombre : le nombre suivi de l'icône", () => {
		const root = renderText("Gagnez 3 éthers.");
		const aether = root.querySelector(".card-text__aether");
		// L'icône porte un titre « Éther » pour les lecteurs d'écran.
		expect(aether?.textContent).toBe("3Éther");
		expect(aether?.querySelector("svg")).not.toBeNull();
		expect(root.textContent).not.toContain("éther");
	});

	test("éther seul : l'icône sans nombre", () => {
		const aether =
			renderText("Gagnez un éther.").querySelector(".card-text__aether");
		expect(aether?.textContent).toBe("Éther");
	});

	test("mot-clé en gras, deux-points insécables", () => {
		const strong = renderText("Lancer : infligez 2 dégâts.").querySelector(
			"strong",
		);
		expect(strong?.textContent).toBe("Lancer\u00a0:");
	});

	test("balises : gras, rappel de règle et petit texte", () => {
		const root = renderText(
			"<b>Fort</b> <small><i>rappel</i></small> <small>petit</small>",
		);
		expect(root.querySelector("strong")?.textContent).toBe("Fort");
		expect(root.querySelector(".card-text__reminder")?.textContent).toBe(
			"rappel",
		);
		expect(root.querySelector(".card-text__small")?.textContent).toBe("petit");
		expect(root.innerHTML).not.toContain("&lt;");
	});

	test("(ou) et (hr) deviennent des séparateurs", () => {
		const root = renderText("A(ou)B(hr)C");
		expect(root.querySelector(".card-text__or")?.textContent).toBe("OU");
		expect(root.querySelector(".card-text__rule")).not.toBeNull();
	});

	test("Lien : libellé et rappel de règle", () => {
		const root = renderText("Texte.", "link");
		expect(root.querySelector(".card-text__keyword")?.textContent).toBe("Lien");
		expect(root.querySelector(".card-text__reminder")?.textContent).toBe(
			`(${CARD_KEYWORDS.link.reminder})`,
		);
	});

	test("Duo : rappel seul, sans libellé", () => {
		const root = renderText("Texte.", "duo");
		expect(root.querySelector(".card-text__keyword")).toBeNull();
		expect(root.querySelector(".card-text__reminder")?.textContent).toContain(
			"deux brèches adjacentes",
		);
	});

	test("le texte reste du texte : aucune balise inconnue interprétée", () => {
		const root = renderText('<img src=x onerror="alert(1)">');
		expect(root.querySelector("img")).toBeNull();
	});
});
