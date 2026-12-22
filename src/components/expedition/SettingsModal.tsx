import { X } from "lucide-react";
import type { Card as CardData, Expansion } from "../../types";
import type { CardBans } from "../../utils/cardBans";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Modal } from "../ui/Modal";
import { Tabs } from "../ui/Tabs";
import { CardBanSelector } from "./CardBanSelector";
import { ExpansionSelector } from "./ExpansionSelector";
import { ExpeditionResetConfirm } from "./ExpeditionResetConfirm";
import { MarketSelector, type MarketState } from "./MarketSelector";

export type SettingsTab = "boxes" | "cards" | "market";

interface SettingsModalProps {
	/** Onglet affiché ; `null` quand la modale est fermée. */
	tab: SettingsTab | null;
	onTabChange: (tab: SettingsTab) => void;
	onClose: () => void;
	ownedExpansions: ReadonlySet<Expansion>;
	onToggleExpansion: (expansion: Expansion) => void;
	onSetAllExpansions: (owned: boolean) => void;
	cardBans: CardBans;
	onToggleCardBan: (card: CardData) => void;
	onSetCardsBanned: (cards: CardData[], banned: boolean) => void;
	onResetCardBans: () => void;
	/** Cartes promo tirables (le joueur les possède). */
	includePromos: boolean;
	onIncludePromosChange: (include: boolean) => void;
	/** Une expédition est affichée : changer boîtes ou cartes la retire. */
	expeditionInProgress: boolean;
	/** Un changement de boîtes ou de cartes attend la confirmation. */
	pendingChange: boolean;
	onConfirmChange: () => void;
	onCancelChange: () => void;
	market: MarketState;
}

/** Réglages rarement modifiés : la collection du joueur et le type de marché. */
export const SettingsModal = ({
	tab,
	onTabChange,
	onClose,
	ownedExpansions,
	onToggleExpansion,
	onSetAllExpansions,
	cardBans,
	onToggleCardBan,
	onSetCardsBanned,
	onResetCardBans,
	includePromos,
	onIncludePromosChange,
	expeditionInProgress,
	pendingChange,
	onConfirmChange,
	onCancelChange,
	market,
}: SettingsModalProps) => (
	<Modal
		isOpen={tab !== null}
		onClose={onClose}
		showCloseButton={false}
		widthClassName="max-w-2xl"
	>
		{/* Le défilement reste à l'intérieur : le fond et le liseré de la carte
		    sont des pseudo-éléments qui ne suivraient pas un contenu qui défile.
		    Hauteur fixe : la modale ne change pas de taille d'un onglet à l'autre. */}
		{(titleId) => (
			<Card className="flex h-[min(60rem,calc(100dvh-2rem))] flex-col">
				<div className="relative mb-4">
					<h2
						id={titleId}
						className="font-display text-2xl text-bone-50 text-center"
					>
						Réglages
					</h2>
					<button
						type="button"
						onClick={onClose}
						className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-bone-300 transition-colors hover:text-aether-300"
						aria-label="Fermer"
					>
						<X className="h-6 w-6" />
					</button>
				</div>
				{pendingChange ? (
					<ExpeditionResetConfirm
						onConfirm={onConfirmChange}
						onCancel={onCancelChange}
					/>
				) : (
					expeditionInProgress &&
					tab !== "market" && (
						<p className="mb-3 text-center text-xs italic text-ember-300">
							Expédition en cours : changer de boîtes ou de cartes bannies la
							retirera de l'écran (elle reste dans l'historique).
						</p>
					)
				)}
				<Tabs
					label="Catégories de réglages"
					value={tab ?? "boxes"}
					onChange={onTabChange}
					panelClassName="rune-scroll -mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1"
					tabs={[
						{
							value: "boxes",
							label: "Boîtes",
							content: (
								<ExpansionSelector
									ownedExpansions={ownedExpansions}
									onToggle={onToggleExpansion}
									onSetAll={onSetAllExpansions}
								/>
							),
						},
						{
							value: "cards",
							label: "Cartes",
							content: (
								<CardBanSelector
									ownedExpansions={ownedExpansions}
									bans={cardBans}
									onToggle={onToggleCardBan}
									onSetBanned={onSetCardsBanned}
									onReset={onResetCardBans}
									includePromos={includePromos}
									onIncludePromosChange={onIncludePromosChange}
								/>
							),
						},
						{
							value: "market",
							label: "Marché",
							content: <MarketSelector market={market} />,
						},
					]}
				/>
				<Button variant="secondary" className="w-full mt-4" onClick={onClose}>
					Fermer
				</Button>
			</Card>
		)}
	</Modal>
);
