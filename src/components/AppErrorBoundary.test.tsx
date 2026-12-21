import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { STORAGE_KEYS } from "../utils/storageKeys";
import { AppErrorBoundary } from "./AppErrorBoundary";

const Broken = (): never => {
	throw new Error("rendu impossible");
};

// React et le filet signalent l'erreur dans la console : attendu ici.
let consoleError: ReturnType<typeof spyOn>;
beforeEach(() => {
	consoleError = spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

describe("AppErrorBoundary", () => {
	test("sans erreur, affiche l'app", () => {
		render(
			<AppErrorBoundary>
				<p>app</p>
			</AppErrorBoundary>,
		);
		expect(screen.getByText("app")).toBeTruthy();
	});

	test("une erreur de rendu affiche un message au lieu d'une page blanche", async () => {
		let reloads = 0;
		const user = userEvent.setup();
		render(
			<AppErrorBoundary reload={() => reloads++}>
				<Broken />
			</AppErrorBoundary>,
		);
		expect(screen.getByRole("alert").textContent).toContain("erreur");
		await user.click(screen.getByRole("button", { name: "Recharger la page" }));
		expect(reloads).toBe(1);
	});

	test("« Réinitialiser les réglages » efface toutes les clés de l'app, et elles seules", async () => {
		let reloads = 0;
		const user = userEvent.setup();
		for (const key of Object.values(STORAGE_KEYS)) {
			localStorage.setItem(key, "{}");
		}
		localStorage.setItem("autre-app", "garde");
		render(
			<AppErrorBoundary reload={() => reloads++}>
				<Broken />
			</AppErrorBoundary>,
		);
		await user.click(
			screen.getByRole("button", { name: "Réinitialiser les réglages" }),
		);
		for (const key of Object.values(STORAGE_KEYS)) {
			expect(localStorage.getItem(key)).toBeNull();
		}
		expect(localStorage.getItem("autre-app")).toBe("garde");
		expect(reloads).toBe(1);
	});
});
