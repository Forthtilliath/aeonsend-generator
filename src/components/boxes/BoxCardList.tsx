import type { CardType } from "../../types";
import type { BoxContents, TypedCard } from "../../utils/boxContents";
import { isPromoCard } from "../../utils/promoCards";
import { CostBanner } from "../expedition/CostBanner";

const CARD_GROUPS: { type: CardType; label: string }[] = [
	{ type: "gem", label: "Gemmes" },
	{ type: "relic", label: "Reliques" },
	{ type: "spell", label: "Sorts" },
];

const ITEM_BUTTON =
	"box-card relative w-full text-left rounded-[3px] border border-abyss-600 bg-abyss-850/60 px-3 py-1.5 pr-10 text-sm transition-colors hover:border-aether-600";

/**
 * Losange des cartes promo, expliqué par la légende de la liste. Taille et
 * hauteur en em : centré sur le milieu des minuscules, quelle que soit la
 * taille du texte.
 */
const PromoMark = ({ className = "" }: { className?: string }) => (
	<span
		aria-hidden="true"
		className={`inline-block size-[0.5em] rotate-45 bg-aether-300 align-[0.1em] shadow-[0_0_6px_var(--color-aether-400)] ${className}`}
	/>
);

/** Nom suivi du losange, collé au dernier mot : il ne passe jamais seul à la ligne. */
const PromoName = ({ name }: { name: string }) => {
	const cut = name.lastIndexOf(" ") + 1;
	return (
		<>
			{name.slice(0, cut)}
			<span className="whitespace-nowrap">
				{name.slice(cut)}
				<PromoMark className="ml-1.5" />
			</span>
			<span className="sr-only"> (promo)</span>
		</>
	);
};

/**
 * Cartes du marché d'une boîte, par type, avec leur coût dans le fanion des
 * cartes ; un losange marque les cartes promo.
 */
export const BoxCardList = ({
	box,
	onCardClick,
}: {
	box: BoxContents;
	onCardClick: (card: TypedCard) => void;
}) => (
	<>
		{box.promoCount > 0 && (
			<p className="mb-3 text-xs text-bone-400">
				<PromoMark className="mr-2" />
				Carte promo : tirée seulement si le réglage « Cartes promo » est activé
				(onglet Cartes des réglages).
			</p>
		)}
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
									// Le fanion s'allonge du coût de développement : la case aussi.
									className={`${ITEM_BUTTON} ${
										card.developCost === undefined ? "min-h-11" : "min-h-15"
									}`}
								>
									<span className="block text-bone-100">
										{isPromoCard(card) ? (
											<PromoName name={card.name} />
										) : (
											card.name
										)}
									</span>
									<CostBanner card={card} />
								</button>
							</li>
						))}
					</ul>
				</div>
			))}
		</div>
	</>
);
