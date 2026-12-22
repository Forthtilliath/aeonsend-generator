import type { ReactNode } from "react";
import {
	isCreation,
	isStandalone,
	US_ONLY_EXPANSIONS,
} from "../../data/expansions";
import type { CardType, Mage, Nemesis } from "../../types";
import {
	type BoxContents,
	getMageGaps,
	getNemesisGaps,
	type TypedCard,
} from "../../utils/boxContents";
import { formatNemesisLife } from "../../utils/helpers";
import { isPromoCard } from "../../utils/promoCards";
import { SectionTitle } from "../ui/SectionTitle";
import { Gaps } from "./BoxGaps";
import { FriendFoeList } from "./FriendFoeList";

interface BoxDetailProps {
	box: BoxContents;
	onMageClick: (mage: Mage) => void;
	onNemesisClick: (nemesis: Nemesis) => void;
	onCardClick: (card: TypedCard) => void;
}

const CARD_GROUPS: { type: CardType; label: string }[] = [
	{ type: "gem", label: "Gemmes" },
	{ type: "relic", label: "Reliques" },
	{ type: "spell", label: "Sorts" },
];

const ITEM_BUTTON =
	"w-full text-left rounded-[3px] border border-abyss-600 bg-abyss-850/60 px-3 py-2 transition-colors hover:border-aether-600";

const Section = ({
	title,
	count,
	note,
	children,
}: {
	title: string;
	count: number;
	note?: string;
	children: ReactNode;
}) => (
	<section>
		<SectionTitle>
			{title}{" "}
			<span className="text-bone-400 text-sm">
				({count}
				{note && `, ${note}`})
			</span>
		</SectionTitle>
		{count === 0 ? (
			<p className="text-sm italic text-bone-400">Aucun dans cette boîte.</p>
		) : (
			children
		)}
	</section>
);

/**
 * Mages, Némésis, amis et ennemis, et cartes du marché d'une boîte, avec ce
 * qu'il manque.
 */
export const BoxDetail = ({
	box,
	onMageClick,
	onNemesisClick,
	onCardClick,
}: BoxDetailProps) => (
	<div className="rune-panel p-4 md:p-5 space-y-6">
		<header className="text-center">
			<h2
				id="box-detail-title"
				className="font-display text-3xl text-bone-50 tracking-wide"
			>
				{box.expansion}
			</h2>
			<p className="mt-1 text-xs uppercase tracking-[0.2em] text-bone-400">
				{box.expansion === "Inconnue"
					? "Éléments sans boîte attribuée"
					: isStandalone(box.expansion)
						? "Boîte autonome"
						: isCreation(box.expansion)
							? "Extension non officielle · création"
							: "Extension"}
				{US_ONLY_EXPANSIONS.has(box.expansion) && " · traduction maison"}
			</p>
		</header>

		<Section title="Mages" count={box.mages.length}>
			<ul className="grid gap-2 sm:grid-cols-2">
				{box.mages.map((mage) => (
					<li key={mage.id}>
						<button
							type="button"
							onClick={() => onMageClick(mage)}
							className={ITEM_BUTTON}
						>
							<span className="block font-semibold text-bone-50">
								{mage.name}
							</span>
							<span className="block text-xs italic text-aether-300">
								{[
									mage.title,
									mage.complexity !== undefined &&
										`complexité ${mage.complexity}`,
								]
									.filter(Boolean)
									.join(" · ")}
							</span>
							<Gaps gaps={getMageGaps(mage)} />
						</button>
					</li>
				))}
			</ul>
		</Section>

		<Section title="Némésis" count={box.nemeses.length}>
			<ul className="grid gap-2 sm:grid-cols-2">
				{box.nemeses.map((nemesis) => (
					<li key={nemesis.id}>
						<button
							type="button"
							onClick={() => onNemesisClick(nemesis)}
							className="w-full text-left rounded-[3px] border border-ember-800/70 bg-abyss-850/60 px-3 py-2 transition-colors hover:border-ember-500"
						>
							<span className="block font-semibold text-bone-50">
								{nemesis.name}
							</span>
							<span className="block text-xs text-bone-300">
								Palier {nemesis.tier} · difficulté {nemesis.difficulty} · vie{" "}
								{formatNemesisLife(nemesis)}
							</span>
							<Gaps gaps={getNemesisGaps(nemesis)} />
						</button>
					</li>
				))}
			</ul>
		</Section>

		{box.friends.length + box.foes.length > 0 && (
			<Section
				title="Amis et ennemis"
				count={box.friends.length + box.foes.length}
			>
				<FriendFoeList items={[...box.friends, ...box.foes]} showGaps />
			</Section>
		)}

		<Section
			title="Cartes du marché"
			count={box.cardCount}
			note={
				box.promoCount > 0
					? `dont ${box.promoCount} promo${box.promoCount > 1 ? "s" : ""}`
					: undefined
			}
		>
			<div className="grid gap-4 md:grid-cols-3">
				{CARD_GROUPS.map(({ type, label }) => (
					<div key={type}>
						<h3 className="mb-2 font-display text-sm text-aether-200">
							{label}{" "}
							<span className="text-bone-400">({box.cards[type].length})</span>
						</h3>
						<ul className="space-y-1">
							{box.cards[type].map((card) => (
								<li key={card.id}>
									<button
										type="button"
										onClick={() => onCardClick(card)}
										className={`${ITEM_BUTTON} flex items-baseline justify-between gap-2 py-1.5 text-sm`}
									>
										{/* min-w-0 et espace avant « promo » : un nom long passe à la
										    ligne au lieu de pousser le coût hors de la case. */}
										<span className="min-w-0 text-bone-100">
											{card.name}
											{isPromoCard(card) && (
												<>
													{" "}
													<span className="text-xs text-aether-300">promo</span>
												</>
											)}
										</span>
										<span className="shrink-0 tabular-nums text-xs text-bone-400">
											{card.cost} éther{card.cost > 1 ? "s" : ""}
										</span>
									</button>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</Section>
	</div>
);
