import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import type { Expansion } from "../../types";
import {
	ALL_CARDS,
	type CardBans,
	NO_CARD_BANS,
	setCardsBanned,
	toggleCardBan,
} from "../../utils/cardBans";
import { CardBanSelector } from "./CardBanSelector";

const BOX: Expansion = "Aeon's End";
const boxCards = ALL_CARDS.filter((card) => card.expansion === BOX);

let latest: CardBans = NO_CARD_BANS;
const Harness = ({ owned = [BOX] }: { owned?: Expansion[] }) => {
	const [bans, setBans] = useState<CardBans>(NO_CARD_BANS);
	const [includePromos, setIncludePromos] = useState(false);
	latest = bans;
	return (
		<CardBanSelector
			ownedExpansions={new Set(owned)}
			bans={bans}
			onToggle={(card) => setBans((prev) => toggleCardBan(prev, card))}
			onSetBanned={(cards, banned) =>
				setBans((prev) => setCardsBanned(prev, cards, banned))
			}
			onReset={() => setBans(NO_CARD_BANS)}
			includePromos={includePromos}
			onIncludePromosChange={setIncludePromos}
		/>
	);
};

/** Bloc dépliable de la boîte, ouvert. */
const openBox = async (user: ReturnType<typeof userEvent.setup>) => {
	const summary = screen.getByText(BOX, { selector: "summary" });
	await user.click(summary);
	return within(summary.closest("details") as HTMLElement);
};

describe("CardBanSelector", () => {
	test("ne liste que les boîtes cochées", () => {
		const { container } = render(<Harness />);
		const boxes = container.querySelectorAll("summary");
		expect(boxes.length).toBe(1);
		expect(boxes[0]?.textContent).toContain(BOX);
		expect(boxes[0]?.textContent).toContain("toutes tirables");
	});

	test("cartes d'une boîte rendues à sa première ouverture, puis gardées", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		const summary = screen.getByText(BOX, { selector: "summary" });
		const details = summary.closest("details") as HTMLElement;
		expect(within(details).queryAllByRole("button")).toEqual([]);
		await user.click(summary);
		const count = within(details).getAllByRole("button").length;
		expect(count).toBe(boxCards.length + 2);
		await user.click(summary);
		expect(within(details).getAllByRole("button").length).toBe(count);
	});

	test("aucune boîte : le signale", () => {
		render(<Harness owned={[]} />);
		expect(screen.getByText("Aucune boîte sélectionnée.")).toBeTruthy();
	});

	test("bannir une carte, puis la réautoriser", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		const box = await openBox(user);
		const card = boxCards[0];
		if (!card) throw new Error("boîte vide");
		const button = box.getAllByRole("button", {
			pressed: true,
		})[0] as HTMLElement;

		await user.click(button);
		expect(latest.banned.length).toBe(1);
		expect(button.getAttribute("aria-pressed")).toBe("false");
		expect(screen.getByText(`1 / ${boxCards.length} bannie`)).toBeTruthy();

		await user.click(button);
		expect(latest.banned).toEqual([]);
	});

	test("tout bannir et tout autoriser dans une boîte", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		const box = await openBox(user);
		await user.click(box.getByRole("button", { name: "Tout bannir" }));
		expect(new Set(latest.banned)).toEqual(new Set(boxCards.map((c) => c.id)));
		expect(
			(box.getByRole("button", { name: "Tout bannir" }) as HTMLButtonElement)
				.disabled,
		).toBe(true);
		await user.click(box.getByRole("button", { name: "Tout autoriser" }));
		expect(latest.banned).toEqual([]);
	});

	test("cartes promo masquées par défaut, visibles et marquées une fois activées", async () => {
		const user = userEvent.setup();
		render(<Harness owned={["Guerre Éternelle"]} />);
		const summary = screen.getByText("Guerre Éternelle", {
			selector: "summary",
		});
		await user.click(summary);
		const box = within(summary.closest("details") as HTMLElement);
		expect(box.queryByText("Noyé dans les flammes")).toBeNull();

		await user.click(screen.getByRole("switch", { name: /Cartes promo/ }));
		const promo = box.getByText("Noyé dans les flammes").closest("button");
		expect(promo?.textContent).toContain("Promo");
	});

	test("« Tout réautoriser » vide la liste, désactivé quand elle l'est", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		const reset = screen.getByRole("button", { name: "Tout réautoriser" });
		expect((reset as HTMLButtonElement).disabled).toBe(true);
		const box = await openBox(user);
		await user.click(box.getByRole("button", { name: "Tout bannir" }));
		await user.click(reset);
		expect(latest.banned).toEqual([]);
	});
});
