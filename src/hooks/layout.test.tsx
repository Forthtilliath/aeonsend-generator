import { afterEach, describe, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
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

/** Lectures de `scrollHeight` (une par mesure de mise en page). */
let measures = 0;

/** Cadre de 100 px de haut ; le texte mesure `textHeight` px à la taille normale. */
const mockLayout = (textHeight: number) => {
	measures = 0;
	Object.defineProperty(HTMLElement.prototype, "clientHeight", {
		configurable: true,
		get: () => 100,
	});
	Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
		configurable: true,
		get(this: HTMLElement) {
			measures++;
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
		expect(box.hasAttribute("tabindex")).toBe(false);
	});

	test("un texte trop long garde la plus grande taille qui tient", () => {
		// 120 px × 0,80 = 96 px tient ; 120 px × 0,85 = 102 px déborde.
		mockLayout(120);
		render(<FitBox text="moyen" />);
		const box = screen.getByTestId("box");
		expect(box.style.getPropertyValue("--fit")).toBe("0.80");
		expect(box.hasAttribute("data-overflow")).toBe(false);
	});

	test("chaque taille de 70 à 140 % est trouvée, en 6 mesures au plus", () => {
		for (let scale = 70; scale <= 140; scale += 5) {
			// Texte qui tient tout juste à `scale` %, et plus au pas suivant.
			mockLayout(10_000 / scale);
			const { unmount } = render(<FitBox text={`taille ${scale}`} />);
			const box = screen.getByTestId("box");
			expect(box.style.getPropertyValue("--fit")).toBe(
				(scale / 100).toFixed(2),
			);
			// Taille maximale, 4 pas de dichotomie, contrôle final.
			expect(measures).toBeLessThanOrEqual(6);
			unmount();
		}
	});

	test("à 70 %, un texte qui déborde encore fait défiler le cadre", () => {
		mockLayout(300);
		render(<FitBox text="très long" />);
		const box = screen.getByTestId("box");
		expect(box.style.getPropertyValue("--fit")).toBe("0.70");
		expect(box.hasAttribute("data-overflow")).toBe(true);
		// Cadre qui défile hors d'un bouton : atteignable au clavier.
		expect(box.getAttribute("tabindex")).toBe("0");
	});

	test("dans un bouton, le cadre qui déborde ne devient pas focalisable", () => {
		mockLayout(300);
		render(
			<button type="button">
				<FitBox text="très long" />
			</button>,
		);
		const box = screen.getByTestId("box");
		expect(box.hasAttribute("data-overflow")).toBe(true);
		expect(box.hasAttribute("tabindex")).toBe(false);
	});

	test("recalculé à l'image qui suit le chargement d'une police", async () => {
		// happy-dom n'a pas toujours `document.fonts` : un simple émetteur suffit.
		if (!("fonts" in document)) {
			Object.defineProperty(document, "fonts", {
				configurable: true,
				value: new EventTarget(),
			});
		}
		mockLayout(50);
		render(<FitBox text="police de secours" />);
		const box = screen.getByTestId("box");
		expect(box.style.getPropertyValue("--fit")).toBe("1.40");

		// La vraie police est plus large : le texte prend plus de place.
		mockLayout(300);
		act(() => {
			document.fonts.dispatchEvent(new Event("loadingdone"));
		});
		// Mesure différée d'une image : la nouvelle police n'est appliquée qu'alors.
		expect(box.style.getPropertyValue("--fit")).toBe("1.40");
		await act(
			() =>
				new Promise((resolve) => requestAnimationFrame(() => resolve(null))),
		);
		expect(box.style.getPropertyValue("--fit")).toBe("0.70");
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
