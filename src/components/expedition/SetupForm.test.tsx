import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import type { SetupConfig } from "../../types";
import { SetupForm } from "./SetupForm";

const BASE: SetupConfig = {
	numPlayers: 2,
	extraMages: 2,
	battleCount: 4,
	tier: 1,
	marketResets: 1,
	cardRerolls: 2,
	removeExcess: true,
	xaxosOutcast: false,
	friendsFoes: false,
	stepByStep: false,
};

let latest: SetupConfig = BASE;
const Harness = ({ initial = BASE }: { initial?: SetupConfig }) => {
	const [setup, setSetup] = useState(initial);
	latest = setup;
	return <SetupForm setup={setup} onChange={setSetup} />;
};

const group = (name: string) => within(screen.getByRole("group", { name }));

describe("SetupForm", () => {
	test("le palier ne se choisit qu'en affrontement unique", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		expect(
			screen.queryByRole("group", { name: "Palier de la némésis" }),
		).toBeNull();
		expect(
			screen.getByText("Une némésis de chaque palier, du 1 au 4."),
		).toBeTruthy();

		await user.click(screen.getByRole("button", { name: "1 affrontement" }));
		await user.click(
			group("Palier de la némésis").getByRole("button", { name: "Palier 3" }),
		);
		expect(latest).toMatchObject({ battleCount: 1, tier: 3 });
	});

	test("campagne de 5 : le 5e affrontement est annoncé", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole("button", { name: "Campagne de 5" }));
		expect(latest.battleCount).toBe(5);
		expect(screen.getByText(/puis un boss du 5e affrontement/)).toBeTruthy();
	});

	test("affiche le total de mages tirés", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		expect(screen.getByText("4 mages tirés au sort")).toBeTruthy();
		await user.click(
			group("Nombre de joueurs").getByRole("button", { name: "1" }),
		);
		await user.click(
			group("Mages supplémentaires au tirage").getByRole("button", {
				name: "0",
			}),
		);
		expect(screen.getByText("1 mage tiré au sort")).toBeTruthy();
		expect(latest).toMatchObject({ numPlayers: 1, extraMages: 0 });
	});

	test("« remplace l'ancienne » disparaît sans relance de carte", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		const replace = "La carte relancée remplace l'ancienne";
		expect(
			screen.getByRole("switch", { name: new RegExp(replace) }),
		).toBeTruthy();
		await user.click(
			group("Relances de carte").getByRole("button", { name: "0" }),
		);
		expect(
			screen.queryByRole("switch", { name: new RegExp(replace) }),
		).toBeNull();
	});

	test("interrupteur Xaxos : Paria", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(
			screen.getByRole("switch", { name: /Xaxos : Paria remplace Gravehold/ }),
		);
		expect(latest.xaxosOutcast).toBe(true);
	});

	test("interrupteur pas à pas, seulement en campagne", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(
			screen.getByRole("switch", { name: /Campagne pas à pas/ }),
		);
		expect(latest.stepByStep).toBe(true);
		await user.click(screen.getByRole("button", { name: "1 affrontement" }));
		expect(screen.queryByRole("switch", { name: /pas à pas/ })).toBeNull();
	});

	test("interrupteur Amis et ennemis", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole("switch", { name: /Amis et ennemis/ }));
		expect(latest.friendsFoes).toBe(true);
	});
});
