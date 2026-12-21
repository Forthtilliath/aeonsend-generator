import { useMemo, useState } from "react";
import { compareCards } from "../../data/cardOrder";
import { allCards } from "../../data/catalog";
import { ALL_EXPANSIONS } from "../../data/expansions";
import type { Card, CardType, Expansion } from "../../types";
import { type CardBans, getBannedIds } from "../../utils/cardBans";
import { getTypeLabel } from "../../utils/helpers";
import { isPromoCard, PROMO_IDS } from "../../utils/promoCards";
import { TYPE_SYMBOL } from "../../utils/supply";
import { Switch } from "../ui/Switch";
import { CardText } from "./CardText";
import { CostBanner } from "./CostBanner";

interface CardBanSelectorProps {
	ownedExpansions: ReadonlySet<Expansion>;
	bans: CardBans;
	onToggle: (card: Card) => void;
	/** Bannit (`true`) ou réautorise (`false`) toutes les cartes données. */
	onSetBanned: (cards: Card[], banned: boolean) => void;
	/** Réautorise toutes les cartes. */
	onReset: () => void;
	/** Cartes promo tirables ; masquées de la liste sinon. */
	includePromos: boolean;
	onIncludePromosChange: (include: boolean) => void;
}

interface TypedCard {
	card: Card;
	type: CardType;
}

const LINK = "text-aether-300/90 hover:text-aether-200 disabled:opacity-40";

/** Cartes du marché par boîte, dans l'ordre des vagues, gemmes puis reliques puis sorts. */
const CARDS_BY_EXPANSION: ReadonlyMap<Expansion, TypedCard[]> = (() => {
	const typed: TypedCard[] = [
		...allCards.gems.map((card) => ({ card, type: "gem" as const })),
		...allCards.relics.map((card) => ({ card, type: "relic" as const })),
		...allCards.spells.map((card) => ({ card, type: "spell" as const })),
	];
	return new Map(
		ALL_EXPANSIONS.map((expansion) => [
			expansion,
			typed
				.filter(({ card }) => card.expansion === expansion)
				.sort(
					(a, b) => a.card.cost - b.card.cost || compareCards(a.card, b.card),
				),
		]),
	);
})();

/** Exclusion carte par carte, en plus du choix des boîtes. */
export const CardBanSelector = ({
	ownedExpansions,
	bans,
	onToggle,
	onSetBanned,
	onReset,
	includePromos,
	onIncludePromosChange,
}: CardBanSelectorProps) => {
	// Un Set : la liste est consultée pour chaque carte de chaque boîte.
	const bannedIds = useMemo(() => getBannedIds(bans), [bans]);
	// Le contenu d'une boîte (une centaine de cartes avec leur texte) n'est
	// rendu qu'à sa première ouverture : l'onglet s'ouvre sans délai.
	const [opened, setOpened] = useState<ReadonlySet<Expansion>>(() => new Set());
	const markOpened = (expansion: Expansion): void =>
		setOpened((prev) =>
			prev.has(expansion) ? prev : new Set(prev).add(expansion),
		);
	const groups = ALL_EXPANSIONS.filter((e) => ownedExpansions.has(e))
		.map((expansion) => ({
			expansion,
			cards: (CARDS_BY_EXPANSION.get(expansion) ?? []).filter(
				({ card }) => includePromos || !isPromoCard(card),
			),
		}))
		.filter(({ cards }) => cards.length > 0);
	return (
		<section aria-label="Cartes bannies">
			<Switch
				className="mb-4 text-sm text-bone-100"
				checked={includePromos}
				onChange={onIncludePromosChange}
				label="Cartes promo"
				hint={`${PROMO_IDS.size} cartes promo, rangées dans la boîte de leur vague. Activez si vous les possédez : sinon, elles ne sont jamais tirées.`}
			/>
			<div className="mb-2 flex items-start justify-between gap-3 text-sm">
				<p className="text-bone-400">
					Cartes allumées : tirables au marché. Touchez une carte pour la
					bannir, par exemple si elle manque à votre collection.
				</p>
				<button
					type="button"
					className={`${LINK} shrink-0`}
					onClick={onReset}
					disabled={bans.banned.length === 0}
				>
					Tout réautoriser
				</button>
			</div>
			{groups.length === 0 && (
				<p className="text-sm text-ember-300">Aucune boîte sélectionnée.</p>
			)}
			<div className="divide-y divide-abyss-700/70">
				{groups.map(({ expansion, cards }) => {
					const boxCards = cards.map(({ card }) => card);
					const banned = boxCards.filter((card) => bannedIds.has(card.id));
					return (
						<details
							key={expansion}
							className="py-2"
							onToggle={(event) => {
								if (event.currentTarget.open) markOpened(expansion);
							}}
						>
							<summary className="cursor-pointer text-sm font-semibold text-bone-100">
								{expansion}
								<span className="ml-2 font-normal text-bone-500">
									{banned.length === 0
										? "toutes tirables"
										: `${banned.length} / ${cards.length} bannie${banned.length > 1 ? "s" : ""}`}
								</span>
							</summary>
							{opened.has(expansion) && (
								<>
									<div className="mt-2 flex gap-3 text-xs">
										<button
											type="button"
											className={LINK}
											onClick={() => onSetBanned(boxCards, false)}
											disabled={banned.length === 0}
										>
											Tout autoriser
										</button>
										<button
											type="button"
											className={LINK}
											onClick={() => onSetBanned(boxCards, true)}
											disabled={banned.length === cards.length}
										>
											Tout bannir
										</button>
									</div>
									<div className="mt-2 grid gap-1.5 sm:grid-cols-2">
										{cards.map(({ card, type }) => {
											const isBanned = bannedIds.has(card.id);
											return (
												<button
													type="button"
													key={card.id}
													onClick={() => onToggle(card)}
													aria-pressed={!isBanned}
													data-type={type}
													className="rune-toggle ban-card flex flex-col gap-1 px-8 pt-2 pb-3 text-center"
												>
													<span className="flex items-baseline gap-1.5 text-xs font-semibold">
														<span className="ban-card__name min-w-0 flex-1">
															{card.name}
														</span>
														{isPromoCard(card) && (
															<span className="text-aether-300">Promo</span>
														)}
														{isBanned && (
															<span className="text-ember-300">Bannie</span>
														)}
													</span>
													<span
														className="ban-card__type"
														title={getTypeLabel(type)}
													>
														<span aria-hidden="true">{TYPE_SYMBOL[type]}</span>
														<span className="sr-only">
															{getTypeLabel(type)}
														</span>
													</span>
													<CostBanner card={card} />
													<CardText card={card} />
												</button>
											);
										})}
									</div>
								</>
							)}
						</details>
					);
				})}
			</div>
		</section>
	);
};
