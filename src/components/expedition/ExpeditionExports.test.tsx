import { afterEach, describe, expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { makeExpedition } from "../../testing/fixtures";
import { setNavigator } from "../../testing/navigator";
import { parseShareHash, SHARE_PREFIX } from "../../utils/shareLink";
import { ExpeditionExports } from "./ExpeditionExports";

/** Après userEvent.setup(), qui installe son propre presse-papiers. */
const renderExports = (nav: Record<string, unknown> = {}) => {
	const user = userEvent.setup();
	setNavigator(nav);
	render(<ExpeditionExports expedition={makeExpedition()} />);
	return user;
};

const shareButton = () =>
	screen.getByRole("button", { name: "Partager le lien" });

afterEach(() => {
	setNavigator({ share: undefined, clipboard: undefined });
});

describe("ExpeditionExports", () => {
	test("partage : menu du système, avec un lien valide", async () => {
		const share = mock(async (_: ShareData) => {});
		const user = renderExports({ share });
		await user.click(shareButton());

		const url = share.mock.calls[0]?.[0].url ?? "";
		const hash = url.slice(url.indexOf(SHARE_PREFIX));
		expect(parseShareHash(hash)?.ok).toBe(true);
		expect(screen.getByRole("status").textContent).toBe("");
	});

	test("sans menu de partage : lien copié", async () => {
		const writeText = mock(async (_: string) => {});
		const user = renderExports({ share: undefined, clipboard: { writeText } });
		await user.click(shareButton());

		expect(writeText.mock.calls[0]?.[0]).toContain(SHARE_PREFIX);
		expect(screen.getByRole("status").textContent).toBe(
			"Lien copié : collez-le pour le partager.",
		);
	});

	test("partage annulé : rien n'est copié", async () => {
		const writeText = mock(async (_: string) => {});
		const user = renderExports({
			share: mock(async () => {
				throw new DOMException("annulé", "AbortError");
			}),
			clipboard: { writeText },
		});
		await user.click(shareButton());
		expect(writeText).not.toHaveBeenCalled();
	});

	test("copie impossible : message d'erreur", async () => {
		const user = renderExports({
			share: undefined,
			clipboard: {
				writeText: mock(async () => {
					throw new Error("refusé");
				}),
			},
		});
		await user.click(shareButton());
		expect(screen.getByRole("status").textContent).toBe(
			"Impossible de copier le lien sur cet appareil.",
		);
	});

	test("Imprimer : boîte d'impression du navigateur", async () => {
		// Absent de happy-dom.
		const print = mock(() => {});
		Object.defineProperty(window, "print", {
			value: print,
			configurable: true,
		});
		const user = renderExports();
		await user.click(screen.getByRole("button", { name: "Imprimer" }));
		expect(print).toHaveBeenCalledTimes(1);
	});
});
