import { describe, expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { allFoes, allFriends } from "../../data/friendsFoes";
import { at } from "../../testing/at";
import { makeBattle } from "../../testing/fixtures";
import type { Battle } from "../../types";
import { BattleCard } from "./BattleCard";

const firstMageId = (): string => at(makeBattle().mages, 0).id;

const renderBattle = (battle: Battle, excess: Record<string, boolean> = {}) => {
	const handlers = {
		onResetMarket: mock(),
		onCardClick: mock(),
		onMageClick: mock(),
		onRemoveCard: mock(),
		onRerollCard: mock(),
		onRerollFriendFoe: mock(),
		onSetResult: mock(),
		onToggleTeam: mock(),
	};
	render(
		<BattleCard
			battle={battle}
			numPlayers={2}
			excessBySlotType={excess}
			{...handlers}
		/>,
	);
	return handlers;
};

describe("BattleCard", () => {
	test("Némésis, mages et les 9 cartes du marché", () => {
		const battle = makeBattle();
		renderBattle(battle);
		expect(screen.getByText(battle.nemesis.name)).toBeTruthy();
		expect(screen.getByText("Affrontement 1 · Palier 1")).toBeTruthy();
		for (const mage of battle.mages) {
			expect(
				screen.getByRole("button", {
					name: `${mage.name} : voir la fiche du mage`,
				}),
			).toBeTruthy();
		}
		expect(
			screen.getAllByRole("button", { name: / : voir la carte$/ }).length,
		).toBe(9);
	});

	test("ouvre la carte et la fiche du mage", async () => {
		const user = userEvent.setup();
		const battle = makeBattle();
		const handlers = renderBattle(battle);
		const card = at(battle.supply, 0);
		await user.click(
			screen.getByRole("button", { name: `${card.name} : voir la carte` }),
		);
		expect(handlers.onCardClick).toHaveBeenCalledWith(card);
		const mage = at(battle.mages, 0);
		await user.click(
			screen.getByRole("button", {
				name: `${mage.name} : voir la fiche du mage`,
			}),
		);
		expect(handlers.onMageClick).toHaveBeenCalledWith(mage);
	});

	test("relance d'une carte et compteur, tant qu'il en reste", async () => {
		const user = userEvent.setup();
		const battle = makeBattle({ remainingRerolls: 2 });
		const handlers = renderBattle(battle);
		expect(screen.getByText(/2 relances de carte/)).toBeTruthy();
		const card = at(battle.supply, 2);
		await user.click(
			screen.getByRole("button", { name: `Relancer ${card.name}` }),
		);
		expect(handlers.onRerollCard).toHaveBeenCalledWith(card.position);
	});

	test("sans relance restante : ni compteur ni bouton de relance", () => {
		renderBattle(makeBattle({ remainingRerolls: 0 }));
		expect(screen.queryByText(/relances? de carte/)).toBeNull();
		expect(screen.queryAllByRole("button", { name: /^Relancer / })).toEqual([]);
	});

	test("réinitialisation du marché, désactivée à 0", async () => {
		const user = userEvent.setup();
		const handlers = renderBattle(makeBattle({ remainingResets: 1 }));
		await user.click(
			screen.getByRole("button", { name: /Réinitialiser \(1\)/ }),
		);
		expect(handlers.onResetMarket).toHaveBeenCalledTimes(1);
	});

	test("bouton de réinitialisation désactivé quand il n'en reste plus", () => {
		renderBattle(makeBattle({ remainingResets: 0 }));
		const reset = screen.getByRole("button", { name: /Réinitialiser \(0\)/ });
		expect((reset as HTMLButtonElement).disabled).toBe(true);
	});

	test("croix de retrait seulement sur le type en surplus", async () => {
		const user = userEvent.setup();
		const battle = makeBattle();
		const handlers = renderBattle(battle, { gem: true });
		const removable = screen.getAllByRole("button", { name: /^Retirer / });
		expect(removable.length).toBe(
			battle.supply.filter((c) => c.type === "gem").length,
		);
		const gem = at(battle.supply, 0);
		await user.click(
			screen.getByRole("button", { name: `Retirer ${gem.name}` }),
		);
		expect(handlers.onRemoveCard).toHaveBeenCalledWith(gem.position);
	});

	test("relance de l'ami et de l'ennemi", async () => {
		const user = userEvent.setup();
		const friend = at(allFriends, 0);
		const foe = at(allFoes, 0);
		const handlers = renderBattle(makeBattle({ friend, foe }));
		await user.click(
			screen.getByRole("button", { name: `Relancer ${foe.name}` }),
		);
		expect(handlers.onRerollFriendFoe).toHaveBeenCalledWith("foe");
		await user.click(
			screen.getByRole("button", {
				name: `Relancer ${friend.name}, ${friend.title}`,
			}),
		);
		expect(handlers.onRerollFriendFoe).toHaveBeenCalledWith("friend");
	});

	describe("mages en surnombre", () => {
		const renderTeam = (team?: string[]) => {
			const battle = makeBattle();
			const onToggleTeam = mock();
			render(
				<BattleCard
					battle={{ ...battle, ...(team && { team }) }}
					numPlayers={1}
					excessBySlotType={{}}
					onResetMarket={mock()}
					onCardClick={mock()}
					onMageClick={mock()}
					onRemoveCard={mock()}
					onRerollCard={mock()}
					onRerollFriendFoe={mock()}
					onSetResult={mock()}
					onToggleTeam={onToggleTeam}
				/>,
			);
			const [first, second] = battle.mages;
			if (!first || !second) throw new Error("deux mages attendus");
			const toggle = (name: string) =>
				screen.getByRole("button", {
					name: `Retenir ${name} dans l'équipe`,
				}) as HTMLButtonElement;
			return { first, second, toggle, onToggleTeam };
		};

		test("invite à retenir l'équipe ; un clic retient le mage", async () => {
			const { first, toggle, onToggleTeam } = renderTeam();
			expect(screen.getByText(/retenez votre équipe \(0\/1\)/)).toBeTruthy();
			await userEvent.setup().click(toggle(first.name));
			expect(onToggleTeam).toHaveBeenCalledWith(first.id);
		});

		test("équipe complète : mage retenu marqué, les autres en attente", () => {
			const { first, second, toggle } = renderTeam([firstMageId()]);
			expect(screen.getByText(/Équipe complète \(1\/1\)/)).toBeTruthy();
			expect(toggle(first.name).getAttribute("aria-pressed")).toBe("true");
			expect(toggle(first.name).textContent).toBe("Retenu");
			expect(toggle(second.name).disabled).toBe(true);
		});

		test("autant de mages que de joueurs : pas de choix", () => {
			renderBattle(makeBattle());
			expect(
				screen.getByText("Votre équipe pour cet affrontement."),
			).toBeTruthy();
			expect(screen.queryByRole("button", { name: /^Retenir/ })).toBeNull();
		});
	});

	test("issue de l'affrontement : choisir, puis effacer d'un second clic", async () => {
		const user = userEvent.setup();
		const handlers = renderBattle(makeBattle());
		const victory = screen.getByRole("button", { name: "Victoire" });
		expect(victory.getAttribute("aria-pressed")).toBe("false");
		await user.click(victory);
		expect(handlers.onSetResult).toHaveBeenCalledWith("victory");

		const won = renderBattle(makeBattle({ result: "defeat" }));
		const defeats = screen.getAllByRole("button", { name: "Défaite" });
		const pressed = defeats.find(
			(button) => button.getAttribute("aria-pressed") === "true",
		);
		expect(pressed).toBeTruthy();
		if (pressed) await user.click(pressed);
		expect(won.onSetResult).toHaveBeenCalledWith(null);
	});
});
