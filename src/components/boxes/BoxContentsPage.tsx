import { ArrowLeft } from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import { HOME_ROUTE } from "../../hooks/useHashRoute";
import type { Expansion, Mage, Nemesis, SupplyCard } from "../../types";
import {
	getBoxContents,
	listBoxes,
	type TypedCard,
} from "../../utils/boxContents";
import { CardModal } from "../expedition/CardModal";
import { PageShell } from "../ui/PageShell";
import { BoxDetail } from "./BoxDetail";
import { BoxOverview } from "./BoxOverview";
import { NemesisModal } from "./NemesisModal";

const MageModal = lazy(() =>
	import("../expedition/MageModal").then((m) => ({ default: m.MageModal })),
);

/** Carte agrandie hors marché : emplacement fictif, sans contrainte de coût. */
const toSupply = (card: TypedCard): SupplyCard => ({
	...card,
	position: 1,
	criteria: { type: card.type, operator: "any", cost: null },
});

/**
 * Page « Contenu des boîtes » : ce que chaque boîte apporte (mages, Némésis,
 * amis et ennemis, cartes du marché) et ce qu'il reste à saisir, pour vérifier les données.
 */
export const BoxContentsPage = () => {
	const boxes = useMemo(() => listBoxes().map(getBoxContents), []);
	const [selected, setSelected] = useState<Expansion>("Aeon's End");
	const [selectedCard, setSelectedCard] = useState<SupplyCard | null>(null);
	const [selectedMage, setSelectedMage] = useState<Mage | null>(null);
	const [selectedNemesis, setSelectedNemesis] = useState<Nemesis | null>(null);
	const box = boxes.find((b) => b.expansion === selected) ?? boxes[0];

	const select = (expansion: Expansion): void => {
		setSelected(expansion);
		const detail = document.getElementById("box-detail");
		// Sur ordinateur, le détail suit le défilement à côté du tableau : il
		// repart du haut pour la nouvelle boîte.
		const scroller = document.getElementById("box-detail-scroll");
		if (scroller) scroller.scrollTop = 0;
		// Sur téléphone, le détail est sous le tableau ; sur ordinateur, tout en
		// bas de la liste, il remonte avec la fin de la grille : on ramène son
		// haut à l'écran.
		const top = detail?.getBoundingClientRect().top ?? 0;
		if (detail && (top > window.innerHeight || top < 0)) {
			const reduceMotion = window.matchMedia?.(
				"(prefers-reduced-motion: reduce)",
			).matches;
			detail.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
		}
	};

	return (
		<PageShell>
			<header className="pt-6 md:pt-10">
				<a
					href={HOME_ROUTE}
					className="inline-flex items-center gap-1.5 text-sm text-aether-300 hover:text-aether-200"
				>
					<ArrowLeft aria-hidden="true" className="h-4 w-4" />
					Retour au générateur
				</a>
				<h1 className="mt-4 text-center font-display text-4xl md:text-5xl text-bone-50">
					Contenu des boîtes
				</h1>
				<p className="mt-2 text-center font-lore italic text-bone-300">
					Mages, Némésis, amis et ennemis, et cartes du marché de chaque boîte.
				</p>
			</header>

			{/* Tableau à sa largeur naturelle : ses colonnes ne sont jamais coupées. */}
			<div className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start">
				<BoxOverview boxes={boxes} selected={selected} onSelect={select} />
				{box && (
					<section
						id="box-detail"
						aria-labelledby="box-detail-title"
						// Ordinateur : toujours visible à côté du tableau, même en bas de
						// la liste ; défile seul (dans BoxDetail) s'il est plus haut que l'écran.
						className="scroll-mt-4 lg:sticky lg:top-4"
					>
						<BoxDetail
							box={box}
							onMageClick={setSelectedMage}
							onNemesisClick={setSelectedNemesis}
							onCardClick={(card) => setSelectedCard(toSupply(card))}
						/>
					</section>
				)}
			</div>

			<CardModal card={selectedCard} onClose={() => setSelectedCard(null)} />
			<NemesisModal
				nemesis={selectedNemesis}
				onClose={() => setSelectedNemesis(null)}
			/>
			<Suspense fallback={null}>
				{selectedMage && (
					<MageModal
						mage={selectedMage}
						onClose={() => setSelectedMage(null)}
					/>
				)}
			</Suspense>
		</PageShell>
	);
};
