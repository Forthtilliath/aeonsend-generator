import { afterEach, describe, expect, jest, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { UNDO_DELAY_MS, UndoToast } from "./UndoToast";

afterEach(() => jest.useRealTimers());

describe("UndoToast", () => {
	test("rien sans action, mais la zone d'annonce existe déjà", () => {
		render(<UndoToast action={null} onUndo={() => {}} onDismiss={() => {}} />);
		expect(screen.getByRole("status").textContent).toBe("");
	});

	test("« Annuler » et « Masquer » appellent leur action", () => {
		const calls: string[] = [];
		render(
			<UndoToast
				action={{ label: "Carte retirée." }}
				onUndo={() => calls.push("undo")}
				onDismiss={() => calls.push("dismiss")}
			/>,
		);
		expect(screen.getByRole("status").textContent).toContain("Carte retirée.");
		fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
		fireEvent.click(screen.getByRole("button", { name: "Masquer" }));
		expect(calls).toEqual(["undo", "dismiss"]);
	});

	test("disparaît seul après le délai, relancé par une nouvelle action", () => {
		jest.useFakeTimers();
		let dismissed = 0;
		const onDismiss = () => dismissed++;
		const { rerender } = render(
			<UndoToast
				action={{ label: "Carte retirée." }}
				onUndo={() => {}}
				onDismiss={onDismiss}
			/>,
		);
		act(() => jest.advanceTimersByTime(UNDO_DELAY_MS - 1000));
		// Nouvelle action, même libellé : le délai repart de zéro.
		rerender(
			<UndoToast
				action={{ label: "Carte retirée." }}
				onUndo={() => {}}
				onDismiss={onDismiss}
			/>,
		);
		act(() => jest.advanceTimersByTime(UNDO_DELAY_MS - 1000));
		expect(dismissed).toBe(0);
		act(() => jest.advanceTimersByTime(1000));
		expect(dismissed).toBe(1);
	});
});
