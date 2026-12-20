import { describe, expect, test } from "bun:test";
import {
	act,
	fireEvent,
	render,
	renderHook,
	screen,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
	defaultCustomMarket,
	marketTemplates,
} from "../../data/marketTemplates";
import { useMarket } from "../../hooks/useMarket";
import type { MarketCondition } from "../../types";
import { MarketSelector } from "./MarketSelector";
import { MarketSlotEditor } from "./MarketSlotEditor";

const Harness = () => <MarketSelector market={useMarket()} />;

describe("MarketSelector", () => {
	test("un bouton par modèle fourni, plus Personnalisable", () => {
		render(<Harness />);
		for (const template of marketTemplates.values()) {
			const title = template.name.split(":")[0]?.trim() ?? template.name;
			expect(
				screen.getByRole("button", { name: new RegExp(`^${title}`) }),
			).toBeTruthy();
		}
		expect(
			screen.getByRole("button", { name: /^Personnalisable/ }),
		).toBeTruthy();
	});

	test("« Modifier » copie le modèle et ouvre l'éditeur", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole("button", { name: /Modifier \(copier/ }));
		expect(screen.getByText("Composer le marché")).toBeTruthy();
		expect(
			screen.getAllByRole("combobox", { name: "Type de carte" }).length,
		).toBe(9);
	});

	test("enregistrer puis supprimer un preset", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole("button", { name: /^Personnalisable/ }));
		const save = screen.getByRole("button", {
			name: "Sauvegarder comme preset",
		});
		expect((save as HTMLButtonElement).disabled).toBe(true);

		await user.type(screen.getByPlaceholderText("Nom du preset"), "Mon marché");
		await user.click(save);
		expect(screen.getByRole("button", { name: /^Mon marché/ })).toBeTruthy();
		expect(
			(screen.getByPlaceholderText("Nom du preset") as HTMLInputElement).value,
		).toBe("");

		await user.click(
			screen.getByRole("button", { name: "Supprimer le preset Mon marché" }),
		);
		expect(screen.queryByRole("button", { name: /^Mon marché/ })).toBeNull();
	});

	test("modifier un emplacement change le marché personnalisé", async () => {
		const user = userEvent.setup();
		const { result } = renderHook(() => useMarket());
		act(() => result.current.setSelectedMarket("custom"));
		render(<MarketSelector market={result.current} />);
		const [firstType] = screen.getAllByRole("combobox", {
			name: "Type de carte",
		});
		await user.selectOptions(firstType as HTMLElement, "relic");
		expect(result.current.customMarket[0]?.type).toBe("relic");
		expect(result.current.customMarket.slice(1)).toEqual(
			defaultCustomMarket.slice(1),
		);
	});
});

/** Emplacement seul, avec sa valeur courante lisible dans un `<output>`. */
const Slot = ({ initial }: { initial: MarketCondition }) => {
	const [slot, setSlot] = useState(initial);
	return (
		<>
			<MarketSlotEditor slot={slot} onChange={setSlot} />
			<output>{JSON.stringify(slot)}</output>
		</>
	);
};

describe("MarketSlotEditor", () => {
	const current = () =>
		JSON.parse(
			screen.getByRole("status").textContent ?? "{}",
		) as MarketCondition;

	test("passer en « Entre » garde le coût et propose un maximum cohérent", async () => {
		const user = userEvent.setup();
		render(<Slot initial={{ type: "gem", operator: "<=", cost: 6 }} />);
		await user.selectOptions(
			screen.getByRole("combobox", { name: "Condition de coût" }),
			"range",
		);
		expect(current()).toEqual({
			type: "gem",
			operator: "range",
			cost: 6,
			costMax: 6,
		});
	});

	test("le minimum ne dépasse jamais le maximum, coûts bornés à 9", () => {
		render(
			<Slot
				initial={{ type: "spell", operator: "range", cost: 2, costMax: 4 }}
			/>,
		);
		fireEvent.change(screen.getByRole("spinbutton", { name: "Min" }), {
			target: { value: "7" },
		});
		expect(current()).toMatchObject({ cost: 7, costMax: 7 });
		fireEvent.change(screen.getByRole("spinbutton", { name: "Max" }), {
			target: { value: "15" },
		});
		expect(current().operator === "range" && current().costMax).toBe(9);
	});

	test("« Tout » retire le champ de coût", async () => {
		const user = userEvent.setup();
		render(<Slot initial={{ type: "relic", operator: "=", cost: 5 }} />);
		await user.selectOptions(
			screen.getByRole("combobox", { name: "Condition de coût" }),
			"any",
		);
		expect(current()).toEqual({ type: "relic", operator: "any", cost: null });
		expect(within(document.body).queryByRole("spinbutton")).toBeNull();
	});
});
