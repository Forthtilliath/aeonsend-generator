import { afterEach, describe, expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { makeBattle, makeExpedition } from "../../testing/fixtures";
import { buildShareUrl, SHARE_PREFIX } from "../../utils/shareLink";
import { SharedLinkPrompt } from "./SharedLinkPrompt";

const expedition = makeExpedition({
	battles: [makeBattle(), makeBattle({ number: 2, tier: 2 })],
});
/** Sur une base vide, le lien se réduit à son ancre. */
const shareHash = (): string => buildShareUrl(expedition, "");

const openWith = (hash: string) => {
	window.location.hash = hash;
	const onShow = mock();
	render(<SharedLinkPrompt onShow={onShow} />);
	return { onShow, user: userEvent.setup() };
};

afterEach(() => {
	window.history.replaceState(null, "", "/");
});

describe("SharedLinkPrompt", () => {
	test("sans lien de partage : rien", () => {
		openWith("#/autre");
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("lien valide : résumé sans spoiler, ancre retirée, affichage sur demande", async () => {
		const { onShow, user } = openWith(shareHash());
		expect(
			screen.getByText("Campagne de 2 affrontements pour 2 joueurs."),
		).toBeTruthy();
		expect(
			screen.queryByText(expedition.battles[0]?.nemesis.name ?? ""),
		).toBeNull();
		expect(window.location.hash).toBe("");

		await user.click(screen.getByRole("button", { name: "Afficher" }));
		expect(onShow).toHaveBeenCalledTimes(1);
		const [shown] = onShow.mock.calls[0] ?? [];
		expect(shown.battles).toHaveLength(2);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("Ignorer : rien n'est affiché", async () => {
		const { onShow, user } = openWith(shareHash());
		await user.click(screen.getByRole("button", { name: "Ignorer" }));
		expect(onShow).not.toHaveBeenCalled();
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("lien invalide : message, rien d'affiché", async () => {
		const { onShow, user } = openWith(`${SHARE_PREFIX}%%%`);
		expect(screen.getByRole("alert").textContent).toContain(
			"Lien de partage invalide",
		);
		await user.click(screen.getByRole("button", { name: "Fermer" }));
		expect(onShow).not.toHaveBeenCalled();
	});

	test("lien ouvert alors que la page est déjà chargée", () => {
		openWith("");
		act(() => {
			window.location.hash = shareHash();
			window.dispatchEvent(new HashChangeEvent("hashchange"));
		});
		expect(screen.getByRole("button", { name: "Afficher" })).toBeTruthy();
	});
});
