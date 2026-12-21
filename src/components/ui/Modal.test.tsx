import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Modal } from "./Modal";

const Harness = ({ onClose = () => {} }: { onClose?: () => void }) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Ouvrir
			</button>
			<Modal
				isOpen={open}
				onClose={() => {
					onClose();
					setOpen(false);
				}}
			>
				{(titleId) => (
					<>
						<h2 id={titleId}>Titre</h2>
						<button type="button">Premier</button>
						<button type="button">Dernier</button>
					</>
				)}
			</Modal>
		</>
	);
};

const openModal = async () => {
	const user = userEvent.setup();
	render(<Harness />);
	await user.click(screen.getByRole("button", { name: "Ouvrir" }));
	return user;
};

describe("Modal", () => {
	test("n'affiche rien fermée", () => {
		render(<Harness />);
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	test("dialogue nommé par son titre, focus sur le premier élément", async () => {
		await openModal();
		const dialog = screen.getByRole("dialog", { name: "Titre" });
		expect(dialog.getAttribute("aria-modal")).toBe("true");
		// Premier élément atteignable : la croix de fermeture.
		expect(document.activeElement).toBe(
			screen.getByRole("button", { name: "Fermer" }),
		);
	});

	test("Échap ferme et rend le focus au bouton d'ouverture", async () => {
		const user = await openModal();
		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(document.activeElement).toBe(
			screen.getByRole("button", { name: "Ouvrir" }),
		);
	});

	test("Tab et Maj+Tab bouclent dans la modale", async () => {
		const user = await openModal();
		const close = screen.getByRole("button", { name: "Fermer" });
		const last = screen.getByRole("button", { name: "Dernier" });
		last.focus();
		await user.tab();
		expect(document.activeElement).toBe(close);
		await user.tab({ shift: true });
		expect(document.activeElement).toBe(last);
	});

	test("clic sur le fond : ferme seulement s'il y commence", async () => {
		const onClose = mock();
		const user = userEvent.setup();
		render(<Harness onClose={onClose} />);
		await user.click(screen.getByRole("button", { name: "Ouvrir" }));
		const backdrop = screen.getByRole("dialog").parentElement as HTMLElement;

		// Sélection de texte commencée dans la boîte, relâchée sur le fond.
		fireEvent.pointerDown(screen.getByRole("button", { name: "Premier" }));
		fireEvent.click(backdrop);
		expect(onClose).not.toHaveBeenCalled();

		fireEvent.pointerDown(backdrop);
		fireEvent.click(backdrop);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	test("bloque le défilement de la page puis le rétablit", async () => {
		const user = await openModal();
		expect(document.documentElement.style.overflow).toBe("hidden");
		await user.keyboard("{Escape}");
		expect(document.documentElement.style.overflow).toBe("");
	});
});
