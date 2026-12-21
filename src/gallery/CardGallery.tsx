import type { ReactNode } from "react";
import { GameCardFace } from "../components/expedition/GameCardFace";
import { MageCardFace } from "../components/expedition/MageCardFace";
import { Card as Panel } from "../components/ui/Card";
import { allCards, allMages } from "../data/catalog";
import { getStartingCards, MAGE_CARDS } from "../data/mageCards";
import type { Card, CardType, Mage, MageCard, SupplyCard } from "../types";

/**
 * Page de développement (gallery.html, absente du build) : toutes les cartes
 * du marché et des mages, dans les mêmes conteneurs que l'app, pour repérer
 * un texte trop long même réduit (`data-overflow`). Le test Playwright
 * e2e/gallery.e2e.ts la parcourt en mobile et en ordinateur.
 */

/** Emplacement « Entre 0 et 9 » : le libellé le plus long, le cas le plus serré. */
const toSupply = (
	card: Card,
	type: CardType,
	position: number,
): SupplyCard => ({
	...card,
	type,
	position,
	criteria: { type, operator: "range", cost: 0, costMax: 9 },
});

const MARKET: SupplyCard[] = (
	[
		["gem", allCards.gems],
		["relic", allCards.relics],
		["spell", allCards.spells],
	] as const
).flatMap(([type, cards]) =>
	cards.map((card, idx) => toSupply(card, type, idx + 1)),
);

interface MageEntry {
	mage: Mage;
	/** Cartes de départ : vues seulement agrandies dans l'app. */
	starters: { card: MageCard; tags: string[] }[];
	/** Paquets mis de côté : en grille, puis agrandis. */
	decks: { card: MageCard; tags: string[] }[];
}

const MAGES: MageEntry[] = allMages.map((mage) => ({
	mage,
	starters: getStartingCards(mage).map(({ card, inHand, inDeck }) => ({
		card,
		tags: [
			...(inHand > 0 ? [`${inHand} en main`] : []),
			...(inDeck > 0 ? [`${inDeck} en pioche`] : []),
		],
	})),
	decks: (MAGE_CARDS[mage.id]?.decks ?? []).flatMap((deck) =>
		deck.cards.map((card) => ({
			card,
			tags: card.count ? [`× ${card.count}`] : [],
		})),
	),
}));

/** Même enveloppe que l'écran principal (marges et largeur maximale). */
const Page = ({ children }: { children: ReactNode }) => (
	<div className="px-4 md:px-6">
		<div className="max-w-5xl mx-auto space-y-5 pt-5">{children}</div>
	</div>
);

/**
 * Même enveloppe qu'une modale ouverte (`Modal`, largeur `max-w-md` par
 * défaut) : en plein écran, hors des marges de la page.
 */
const ModalFrame = ({
	width = "max-w-md",
	children,
}: {
	width?: string;
	children: ReactNode;
}) => (
	<div className="p-4 flex justify-center">
		<div className={`w-full ${width}`}>{children}</div>
	</div>
);

const MarketGrid = () => (
	<section className="space-y-5">
		<h2 className="rune-title text-lg">Marché ({MARKET.length} cartes)</h2>
		{/* Comme BattleCard : tablette, puis grille de 2 ou 3 colonnes. */}
		<Panel tone="ember">
			<div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
				{MARKET.map((card) => (
					<div
						key={card.id}
						data-type={card.type}
						data-card={`${card.name} (${card.id}, petite)`}
						className="game-card"
					>
						<GameCardFace card={card} />
					</div>
				))}
			</div>
		</Panel>
	</section>
);

const MarketZooms = () => (
	<section>
		<h2 className="rune-title text-lg text-center">Marché agrandi</h2>
		{MARKET.map((card) => (
			<ModalFrame key={card.id}>
				<div
					data-type={card.type}
					data-card={`${card.name} (${card.id}, agrandie)`}
					className="game-card game-card--large"
				>
					<GameCardFace card={card} detailed />
				</div>
			</ModalFrame>
		))}
	</section>
);

/** Carte d'un mage agrandie, dans le cadre de MageCardZoom. */
const MageZoom = ({
	mage,
	card,
	tags,
}: {
	mage: Mage;
	card: MageCard;
	tags: string[];
}) => (
	<figure className="mage-card-zoom rune-panel rune-panel--sunken relative px-4 pb-4 pt-9">
		<div
			data-type={card.type}
			data-card={`${card.name} (${mage.name}, agrandie)`}
			className="game-card game-card--large"
		>
			<MageCardFace card={card} tags={tags} />
		</div>
	</figure>
);

/** Fiche d'un mage : mêmes marges que MageModal (`max-w-lg`, `p-5 md:p-6`). */
const MageSheet = ({ mage, starters, decks }: MageEntry) => (
	<ModalFrame width="max-w-lg">
		<div className="rune-panel">
			{/* Comme MageModal : la fiche défile (barre de défilement comprise). */}
			<div className="max-h-[85dvh] overflow-y-auto rune-scroll p-5 md:p-6 space-y-4">
				<h3 className="rune-title text-sm">{mage.name}</h3>
				{decks.length > 0 && (
					<div className="grid grid-cols-2 gap-3">
						{decks.map(({ card, tags }, idx) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: liste fixe, noms parfois répétés
								key={idx}
								data-type={card.type}
								data-card={`${card.name} (${mage.name}, petite)`}
								className="game-card game-card--mage"
							>
								<MageCardFace card={card} tags={tags} />
							</div>
						))}
					</div>
				)}
				{[...starters, ...decks].map(({ card, tags }, idx) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: liste fixe, noms parfois répétés
					<MageZoom key={idx} mage={mage} card={card} tags={tags} />
				))}
			</div>
		</div>
	</ModalFrame>
);

export const CardGallery = () => (
	<div className="min-h-dvh text-bone-100 pb-10">
		<Page>
			<h1 className="font-display text-3xl text-bone-50">Galerie des cartes</h1>
			<MarketGrid />
		</Page>
		<MarketZooms />
		<section>
			<h2 className="rune-title text-lg text-center">Cartes des mages</h2>
			{MAGES.filter(
				(entry) => entry.starters.length + entry.decks.length > 0,
			).map((entry) => (
				<MageSheet key={entry.mage.id} {...entry} />
			))}
		</section>
	</div>
);
