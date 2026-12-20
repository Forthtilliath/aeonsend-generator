import { afterEach, describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Modal } from "../components/ui/Modal";
import { useEscapeLayer } from "./useEscapeLayer";
import { useFitText } from "./useFitText";

// --- useFitText -------------------------------------------------------------

const scrollHeight = Object.getOwnPropertyDescriptor(
	HTMLElement.prototype,
	"scrollHeight",
);
const clientHeight = Object.getOwnPropertyDescriptor(
	HTMLElement.prototype,
	"clientHeight",
);

/** Cadre de 100 px de haut ; le texte mesure `textHeight` px à la taille normale. */
const mockLayout = (textHeight: number) => {
	Object.defineProperty(HTMLElement.prototype, "clientHeight", {
		configurable: true,
		get: () => 100,
	});
	Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
		configurable: true,
		get(this: HTMLElement) {
			const fit = Number(this.style.getPropertyValue("--fit") || 1);
			return textHeight * fit;
		},
	});
};

afterEach(() => {
	if (scrollHeight)
		Object.defineProperty(HTMLElement.prototype, "scrollHeight", scrollHeight);
	if (clientHeight)
		Object.defineProperty(HTMLElement.prototype, "clientHeight", clientHeight);
});

const FitBox = ({ text }: { text: string }) => {
	const ref = useFitText<HTMLDivElement>(text);
	return (
		<div ref={ref} data-testid="box">
			{text}
		</div>
	);
};

describe("useFitText", () => {
	test("un texte court est agrandi au maximum", () => {
		mockLayout(50);
		render(<FitBox text="court" />);
		const box = screen.getByTestId("box");
		expect(box.style.getPropertyValue("--fit")).toBe("1.40");
		expect(box.hasAttribute("data-overflow")).toBe(false);
	});

	test("un texte trop long est réduit jusqu'à tenir", () => {
		mockLayout(120);
		render(<FitBox text="moyen" />);
		const fit = Number(
			screen.getByTestId("box").style.getPropertyValue("--fit"),
		);
		expect(fit).toBeLessThan(1);
		expect(fit * 120).toBeLessThanOrEqual(101);
	});

	test("à 70 %, un texte qui déborde encore fait défiler le cadre", () => {
		mockLayout(300);
		render(<FitBox text="très long" />);
		const box = screen.getByTestId("box");
		expect(box.style.getPropertyValue("--fit")).toBe("0.70");
		expect(box.hasAttribute("data-overflow")).toBe(true);
	});
});

// --- useEscapeLayer ---------------------------------------------------------

const Zoom = ({ label, onClose }: { label: string; onClose: () => void }) => {
	useEscapeLayer(onClose);
	return <p>{label}</p>;
};

const Harness = () => {
	const [open, setOpen] = useState(true);
	const [zooms, setZooms] = useState(["Carte", "Brèche"]);
	const close = (label: string) =>
		setZooms((current) => current.filter((z) => z !== label));
	return (
		<Modal isOpen={open} onClose={() => setOpen(false)}>
			<button type="button">Dans la modale</button>
			{zooms.map((label) => (
				<Zoom key={label} label={label} onClose={() => close(label)} />
			))}
		</Modal>
	);
};

describe("useEscapeLayer", () => {
	test("Échap ferme la vue la plus récente, puis la suivante, puis la modale", async () => {
		const user = userEvent.setup();
		render(<Harness />);

		await user.keyboard("{Escape}");
		expect(screen.queryByText("Brèche")).toBeNull();
		expect(screen.getByText("Carte")).toBeTruthy();
		expect(screen.getByRole("dialog")).toBeTruthy();

		await user.keyboard("{Escape}");
		expect(screen.queryByText("Carte")).toBeNull();
		expect(screen.getByRole("dialog")).toBeTruthy();

		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).toBeNull();
	});
});
