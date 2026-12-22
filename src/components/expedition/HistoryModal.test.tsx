import { describe, expect, mock, spyOn, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { allNemeses } from "../../data/catalog";
import type { useExpeditionHistory } from "../../hooks/useExpeditionHistory";
import { toStoredExpedition } from "../../schemas/expedition";
import {
	HISTORY_FILE_FORMAT,
	HISTORY_VERSION,
	type HistoryEntry,
} from "../../schemas/history";
import { at } from "../../testing/at";
import { makeBattle, makeExpedition } from "../../testing/fixtures";
import { makeHistoryEntry } from "../../testing/history";
import { setNavigator } from "../../testing/navigator";
import { buildHistoryFile } from "../../utils/historyFile";
import { STORAGE_KEYS } from "../../utils/storageKeys";
import { HistoryModal } from "./HistoryModal";

type History = ReturnType<typeof useExpeditionHistory>;

const makeHistory = (
	entries: HistoryEntry[],
	currentId: string | null = null,
): History => ({
	entries,
	currentId,
	history: { version: HISTORY_VERSION, entries },
	resume: mock(),
	replay: mock(),
	remove: mock(),
	importEntries: mock(() => ({ added: 1, updated: 0 })),
});

const renderModal = (history: History) => {
	const onShown = mock();
	render(
		<HistoryModal history={history} onClose={() => {}} onShown={onShown} />,
	);
	return { onShown, user: userEvent.setup() };
};

/** Une entrée par expédition (sans les affrontements de leurs détails). */
const items = (): HTMLElement[] =>
	Array.from(
		screen.getByRole("list", { name: "Expéditions passées" }).children,
	) as HTMLElement[];

describe("HistoryModal", () => {
	test("historique vide : invitation à générer, réglages exportables", () => {
		renderModal(makeHistory([]));
		expect(screen.getByRole("dialog", { name: "Historique" })).toBeTruthy();
		expect(screen.getByText(/Aucune expédition/)).toBeTruthy();
		expect(
			(
				screen.getByRole("button", {
					name: "Exporter",
				}) as HTMLButtonElement
			).disabled,
		).toBe(false);
	});

	test("expédition affichée repérée ; reprendre une autre l'affiche", async () => {
		const history = makeHistory(
			[makeHistoryEntry("a"), makeHistoryEntry("b")],
			"a",
		);
		const { onShown, user } = renderModal(history);
		const [current, other] = items();
		if (!current || !other) throw new Error("deux expéditions attendues");
		expect(within(current).getByText("Affichée")).toBeTruthy();
		expect(
			(
				within(current).getByRole("button", {
					name: "Reprendre",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
		await user.click(within(other).getByRole("button", { name: "Reprendre" }));
		expect(history.resume).toHaveBeenCalledWith("b");
		expect(onShown).toHaveBeenCalled();
		await user.click(within(other).getByRole("button", { name: "Rejouer" }));
		expect(history.replay).toHaveBeenCalledWith("b");
	});

	test("détails : boîtes, mages et marché de chaque affrontement", () => {
		const entry = makeHistoryEntry("a");
		renderModal(makeHistory([entry]));
		expect(screen.getByText("Détails")).toBeTruthy();
		expect(screen.getByText(/Affrontement 1 · palier 1/)).toBeTruthy();
		expect(screen.getByText(entry.expansions.join(", "))).toBeTruthy();
	});

	test("campagne en cours : Némésis suivantes cachées jusqu'à la victoire", () => {
		const first = makeBattle({ nemesis: at(allNemeses[1], 0) });
		const second = makeBattle({
			number: 2,
			tier: 2,
			nemesis: at(allNemeses[2], 0),
		});
		const entry = makeHistoryEntry("a", {
			expedition: toStoredExpedition(
				makeExpedition({ id: "a", battles: [first, second] }),
			),
		});
		renderModal(makeHistory([entry]));
		expect(screen.getByText(`${first.nemesis.name} → ?`)).toBeTruthy();
		expect(screen.queryByText(new RegExp(second.nemesis.name))).toBeNull();
		expect(
			screen.getByText(/Encore 1 affrontement caché jusqu'à la victoire/),
		).toBeTruthy();
	});

	test("supprimer demande confirmation", async () => {
		const history = makeHistory([makeHistoryEntry("a")], "a");
		const { user } = renderModal(history);
		await user.click(screen.getByRole("button", { name: "Supprimer" }));
		const confirm = screen.getByRole("alertdialog");
		expect(confirm.textContent).toContain("disparaîtra aussi de l'écran");
		await user.click(within(confirm).getByRole("button", { name: "Annuler" }));
		expect(history.remove).not.toHaveBeenCalled();
		await user.click(screen.getByRole("button", { name: "Supprimer" }));
		await user.click(
			within(screen.getByRole("alertdialog")).getByRole("button", {
				name: "Supprimer",
			}),
		);
		expect(history.remove).toHaveBeenCalledWith("a");
	});

	test("export : un fichier JSON horodaté", async () => {
		const createUrl = spyOn(URL, "createObjectURL").mockReturnValue("blob:x");
		const click = spyOn(
			HTMLAnchorElement.prototype,
			"click",
		).mockImplementation(() => {});
		const { user } = renderModal(makeHistory([makeHistoryEntry("a")]));
		await user.click(screen.getByRole("button", { name: "Exporter" }));
		const anchor = click.mock.contexts[0] as unknown as HTMLAnchorElement;
		expect(anchor.download).toMatch(/^aeons-end-sauvegarde-\d{8}-\d{4}\.json$/);
		createUrl.mockRestore();
		click.mockRestore();
	});

	test("import valide : expéditions ajoutées et message", async () => {
		const history = makeHistory([]);
		const { user } = renderModal(history);
		const entry = makeHistoryEntry("a");
		const text = buildHistoryFile(
			{ version: HISTORY_VERSION, entries: [entry] },
			{},
			new Date(),
		);
		await user.upload(
			screen.getByLabelText("Fichier de sauvegarde à importer"),
			new File([text], "h.json", { type: "application/json" }),
		);
		expect(await screen.findByRole("status")).toBeTruthy();
		expect(screen.getByRole("status").textContent).toBe(
			"Import réussi : 1 expédition ajoutée.",
		);
		expect(history.importEntries).toHaveBeenCalledWith([entry]);
	});

	describe("réglages joints au fichier", () => {
		const upload = async (user: ReturnType<typeof userEvent.setup>) => {
			const text = buildHistoryFile(
				{ version: HISTORY_VERSION, entries: [] },
				{ includePromos: true },
				new Date(),
			);
			await user.upload(
				screen.getByLabelText("Fichier de sauvegarde à importer"),
				new File([text], "h.txt", { type: "text/plain" }),
			);
			return screen.findByRole("alertdialog", {
				name: "Appliquer les réglages du fichier ?",
			});
		};

		test("remplacer : les réglages du fichier sont appliqués", async () => {
			const { user } = renderModal(makeHistory([]));
			const confirm = await upload(user);
			await user.click(
				within(confirm).getByRole("button", { name: "Remplacer" }),
			);
			expect(localStorage.getItem(STORAGE_KEYS.includePromos)).toBe("true");
			expect(screen.getByRole("status").textContent).toBe(
				"Réglages du fichier appliqués.",
			);
			expect(screen.queryByRole("alertdialog")).toBeNull();
		});

		test("garder les miens : rien ne change", async () => {
			const { user } = renderModal(makeHistory([]));
			const confirm = await upload(user);
			await user.click(
				within(confirm).getByRole("button", { name: "Garder les miens" }),
			);
			expect(localStorage.getItem(STORAGE_KEYS.includePromos)).toBeNull();
			expect(screen.queryByRole("alertdialog")).toBeNull();
		});
	});

	test("partager : bouton présent si le navigateur partage des fichiers", async () => {
		const share = mock(async () => {});
		setNavigator({ canShare: () => true, share });
		const { user } = renderModal(makeHistory([makeHistoryEntry("a")]));
		await user.click(screen.getByRole("button", { name: "Partager" }));
		expect(share).toHaveBeenCalledTimes(1);
		setNavigator({ canShare: undefined, share: undefined });
	});

	test("partage en échec : message d'erreur", async () => {
		setNavigator({
			canShare: () => true,
			share: async () => {
				throw new Error("refusé");
			},
		});
		const { user } = renderModal(makeHistory([]));
		await user.click(screen.getByRole("button", { name: "Partager" }));
		expect((await screen.findByRole("alert")).textContent).toContain(
			"Partage impossible",
		);
		setNavigator({ canShare: undefined, share: undefined });
	});

	test("sans partage de fichier : pas de bouton Partager", () => {
		renderModal(makeHistory([]));
		expect(screen.queryByRole("button", { name: "Partager" })).toBeNull();
	});

	test("import invalide : rien n'est appliqué, erreur affichée", async () => {
		const history = makeHistory([]);
		const { user } = renderModal(history);
		const text = JSON.stringify({
			format: HISTORY_FILE_FORMAT,
			version: HISTORY_VERSION,
			entries: [{ ...makeHistoryEntry("a"), limits: null }],
		});
		await user.upload(
			screen.getByLabelText("Fichier de sauvegarde à importer"),
			new File([text], "h.json", { type: "application/json" }),
		);
		expect((await screen.findByRole("alert")).textContent).toContain(
			"rien n'a été importé",
		);
		expect(history.importEntries).not.toHaveBeenCalled();
	});
});
