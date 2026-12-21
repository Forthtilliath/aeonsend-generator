import { usePersistentState } from "@forthtilliath/react-kit/usePersistentState";
import { Sparkles, X } from "lucide-react";
import { type FC, lazy, Suspense, useMemo, useState } from "react";
import { ALL_EXPANSIONS } from "../../data/expansions";
import { useExpedition } from "../../hooks/useExpedition";
import { useMarket } from "../../hooks/useMarket";
import {
	cardBansSchema,
	ownedExpansionsSchema,
	setupConfigSchema,
} from "../../schemas/storage";
import type { Expansion, Mage, SetupConfig, SupplyCard } from "../../types";
import {
	ALL_CARDS,
	type CardBans,
	getBannedIds,
	NO_CARD_BANS,
	setCardsBanned,
	toggleCardBan,
} from "../../utils/cardBans";
import { Button } from "../ui/Button";
import { AppHeader } from "./AppHeader";
import { CardModal } from "./CardModal";
import { ExpeditionResults } from "./ExpeditionResults";
import type { SettingsTab } from "./SettingsModal";
import { SettingsSummary } from "./SettingsSummary";
import { SetupForm } from "./SetupForm";

// Modales lourdes (cartes de départ des mages, listes de cartes à bannir) :
// chargées à la première ouverture, hors du JS de démarrage. Le service worker
// les précharge, donc l'ouverture reste immédiate, même hors ligne.
const MageModal = lazy(() =>
	import("./MageModal").then((m) => ({ default: m.MageModal })),
);
const SettingsModal = lazy(() =>
	import("./SettingsModal").then((m) => ({ default: m.SettingsModal })),
);

const DEFAULT_SETUP: SetupConfig = {
	numPlayers: 2,
	extraMages: 2,
	battleCount: 4,
	tier: 1,
	marketResets: 1,
	cardRerolls: 2,
	removeExcess: true,
	xaxosOutcast: false,
};

const FormExpedition: FC = () => {
	const [selectedCard, setSelectedCard] = useState<SupplyCard | null>(null);
	const [selectedMage, setSelectedMage] = useState<Mage | null>(null);
	const { value: setup, setValue: setSetup } = usePersistentState<SetupConfig>(
		"setupConfig",
		DEFAULT_SETUP,
		{ schema: setupConfigSchema },
	);

	const { value: ownedExpansionsList, setValue: setOwnedExpansionsList } =
		usePersistentState<Expansion[]>("ownedExpansions", ALL_EXPANSIONS, {
			schema: ownedExpansionsSchema,
		});
	const ownedExpansions = useMemo(
		() => new Set(ownedExpansionsList),
		[ownedExpansionsList],
	);
	const toggleExpansion = (expansion: Expansion): void => {
		setOwnedExpansionsList((prev) =>
			prev.includes(expansion)
				? prev.filter((e) => e !== expansion)
				: [...prev, expansion],
		);
	};
	const noBoxSelected = ownedExpansions.size === 0;
	const setAllExpansions = (owned: boolean): void =>
		setOwnedExpansionsList(owned ? [...ALL_EXPANSIONS] : []);
	const [settingsTab, setSettingsTab] = useState<SettingsTab | null>(null);

	const { value: cardBans, setValue: setCardBans } =
		usePersistentState<CardBans>("cardBans", NO_CARD_BANS, {
			schema: cardBansSchema,
		});
	const bannedCards = useMemo(() => getBannedIds(cardBans), [cardBans]);
	const bannedOwnedCount = useMemo(
		() =>
			ALL_CARDS.filter(
				(card) =>
					bannedCards.has(card.id) && ownedExpansions.has(card.expansion),
			).length,
		[bannedCards, ownedExpansions],
	);

	const market = useMarket();
	const { expedition, warnings, dismissWarnings, generate, clear, ...actions } =
		useExpedition(ownedExpansions, bannedCards);

	// Les relances tirent dans les boîtes et cartes autorisées actuelles : les
	// changer pendant une expédition l'efface, après confirmation.
	const [pendingChange, setPendingChange] = useState<{
		apply: () => void;
	} | null>(null);
	const guardChange = (apply: () => void): void => {
		// Une confirmation est déjà affichée : y répondre d'abord.
		if (pendingChange) return;
		if (expedition) setPendingChange({ apply });
		else apply();
	};
	const confirmChange = (): void => {
		pendingChange?.apply();
		clear();
		setPendingChange(null);
	};
	const closeSettings = (): void => {
		setPendingChange(null);
		setSettingsTab(null);
	};

	const handleGenerate = (): void => {
		generate(setup, market.marketConfig);
		setTimeout(() => {
			// Défilement animé, sauf si le système demande de réduire les animations.
			const reduceMotion = window.matchMedia?.(
				"(prefers-reduced-motion: reduce)",
			).matches;
			document.getElementById("expedition-results")?.scrollIntoView({
				behavior: reduceMotion ? "auto" : "smooth",
				block: "start",
			});
		}, 100);
	};

	return (
		<div className="min-h-dvh text-bone-100 px-4 pb-10 md:px-6">
			<div className="cavern" aria-hidden="true" />
			<div className="max-w-5xl mx-auto space-y-5">
				<AppHeader onOpenSettings={() => setSettingsTab("boxes")} />

				<SettingsSummary
					ownedCount={ownedExpansions.size}
					bannedCount={bannedOwnedCount}
					marketName={market.selectedMarketName}
					onOpen={setSettingsTab}
				/>

				<SetupForm setup={setup} onChange={setSetup} />

				<Button
					onClick={handleGenerate}
					variant="primary"
					size="lg"
					className="w-full"
					disabled={noBoxSelected}
					aria-describedby={noBoxSelected ? "no-box-hint" : undefined}
				>
					<Sparkles className="w-5 h-5" />
					{setup.battleCount === 4
						? "Générer une campagne de 4 affrontements"
						: `Générer un affrontement de palier ${setup.tier}`}
				</Button>

				{noBoxSelected && (
					<p id="no-box-hint" className="text-center text-sm text-ember-300">
						Aucune boîte sélectionnée : rien à tirer.{" "}
						<button
							type="button"
							onClick={() => setSettingsTab("boxes")}
							className="underline text-aether-300 hover:text-aether-200"
						>
							Choisir mes boîtes
						</button>
					</p>
				)}

				{warnings.length > 0 && (
					<div
						role="alert"
						className="bg-ember-950/80 border border-ember-600/60 rounded-[3px] p-3 text-sm text-ember-200 flex items-start justify-between gap-3"
					>
						<ul className="space-y-1">
							{warnings.map((w) => (
								<li key={w}>{w}</li>
							))}
						</ul>
						<button
							type="button"
							onClick={dismissWarnings}
							className="text-ember-300 hover:text-bone-50 shrink-0"
							aria-label="Fermer l'avertissement"
						>
							<X className="w-4 h-4" />
						</button>
					</div>
				)}

				{expedition && (
					<ExpeditionResults
						expedition={expedition}
						actions={actions}
						replaceOnReroll={setup.removeExcess}
						onCardClick={setSelectedCard}
						onMageClick={setSelectedMage}
					/>
				)}

				<CardModal card={selectedCard} onClose={() => setSelectedCard(null)} />
				<Suspense fallback={null}>
					{selectedMage && (
						<MageModal
							mage={selectedMage}
							onClose={() => setSelectedMage(null)}
						/>
					)}
				</Suspense>
				<Suspense fallback={null}>
					{settingsTab && (
						<SettingsModal
							tab={settingsTab}
							onTabChange={setSettingsTab}
							onClose={closeSettings}
							ownedExpansions={ownedExpansions}
							onToggleExpansion={(expansion) =>
								guardChange(() => toggleExpansion(expansion))
							}
							onSetAllExpansions={(owned) =>
								guardChange(() => setAllExpansions(owned))
							}
							cardBans={cardBans}
							onToggleCardBan={(card) =>
								guardChange(() =>
									setCardBans((prev) => toggleCardBan(prev, card)),
								)
							}
							onSetCardsBanned={(cards, banned) =>
								guardChange(() =>
									setCardBans((prev) => setCardsBanned(prev, cards, banned)),
								)
							}
							onResetCardBans={() =>
								guardChange(() => setCardBans(NO_CARD_BANS))
							}
							expeditionInProgress={expedition !== null}
							pendingChange={pendingChange !== null}
							onConfirmChange={confirmChange}
							onCancelChange={() => setPendingChange(null)}
							market={market}
						/>
					)}
				</Suspense>
			</div>
		</div>
	);
};

export default FormExpedition;
