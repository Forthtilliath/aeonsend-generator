import { describe, expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Segmented } from "./Segmented";
import { Switch } from "./Switch";
import { Tabs } from "./Tabs";

const TabsHarness = () => {
	const [value, setValue] = useState<"a" | "b" | "c">("a");
	return (
		<Tabs
			label="Catégories"
			value={value}
			onChange={setValue}
			tabs={[
				{ value: "a", label: "Alpha", content: <p>Contenu A</p> },
				{ value: "b", label: "Bêta", content: <p>Contenu B</p> },
				{ value: "c", label: "Gamma", content: <p>Contenu C</p> },
			]}
		/>
	);
};

describe("Tabs", () => {
	test("seul l'onglet actif est tabulable et relié à son panneau", () => {
		render(<TabsHarness />);
		const [alpha, beta] = screen.getAllByRole("tab");
		expect(alpha?.getAttribute("aria-selected")).toBe("true");
		expect(alpha?.tabIndex).toBe(0);
		expect(beta?.tabIndex).toBe(-1);
		const panel = screen.getByRole("tabpanel");
		expect(panel.getAttribute("aria-labelledby")).toBe(alpha?.id ?? "");
		expect(alpha?.getAttribute("aria-controls")).toBe(panel.id);
		expect(panel.textContent).toBe("Contenu A");
	});

	test("flèches, Début et Fin changent d'onglet et déplacent le focus", async () => {
		const user = userEvent.setup();
		render(<TabsHarness />);
		await user.click(screen.getByRole("tab", { name: "Alpha" }));

		await user.keyboard("{ArrowRight}");
		expect(document.activeElement?.textContent).toBe("Bêta");
		expect(screen.getByRole("tabpanel").textContent).toBe("Contenu B");

		await user.keyboard("{End}");
		expect(document.activeElement?.textContent).toBe("Gamma");
		await user.keyboard("{ArrowRight}");
		expect(document.activeElement?.textContent).toBe("Alpha");
		await user.keyboard("{ArrowLeft}");
		expect(document.activeElement?.textContent).toBe("Gamma");
		await user.keyboard("{Home}");
		expect(screen.getByRole("tabpanel").textContent).toBe("Contenu A");
	});

	test("un clic sélectionne l'onglet", async () => {
		const user = userEvent.setup();
		render(<TabsHarness />);
		await user.click(screen.getByRole("tab", { name: "Gamma" }));
		expect(
			screen.getByRole("tab", { name: "Gamma" }).getAttribute("aria-selected"),
		).toBe("true");
	});
});

describe("Segmented", () => {
	test("marque l'option choisie et signale le changement", async () => {
		const onChange = mock();
		const user = userEvent.setup();
		render(
			<Segmented
				label="Joueurs"
				value={2}
				options={[1, 2, 3].map((n) => ({ value: n, label: String(n) }))}
				onChange={onChange}
				hint="Aide"
			/>,
		);
		expect(screen.getByRole("group", { name: "Joueurs" })).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "2" }).getAttribute("aria-pressed"),
		).toBe("true");
		expect(
			screen.getByRole("button", { name: "3" }).getAttribute("aria-pressed"),
		).toBe("false");
		await user.click(screen.getByRole("button", { name: "3" }));
		expect(onChange).toHaveBeenCalledWith(3);
		expect(screen.getByText("Aide")).toBeTruthy();
	});
});

describe("Switch", () => {
	test("interrupteur accessible, au clic comme au clavier", async () => {
		const onChange = mock();
		const user = userEvent.setup();
		render(<Switch checked={false} onChange={onChange} label="Option" />);
		const toggle = screen.getByRole("switch", { name: "Option" });
		expect(toggle.getAttribute("aria-checked")).toBe("false");
		await user.click(screen.getByText("Option"));
		expect(onChange).toHaveBeenLastCalledWith(true);
		toggle.focus();
		await user.keyboard(" ");
		expect(onChange).toHaveBeenCalledTimes(2);
	});
});
