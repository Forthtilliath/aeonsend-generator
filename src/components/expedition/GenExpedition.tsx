import { usePersistentState } from "@forthtilliath/react-kit/usePersistentState";
import {
	type FC,
	lazy,
	Suspense,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { CAMPAIGN_LENGTH } from "../../data/campaign";
import { ALL_EXPANSIONS, OFFICIAL_EXPANSIONS } from "../../data/expansions";
import { useExpedition } from "../../hooks/useExpedition";
import { useMarket } from "../../hooks/useMarket";
import {
	cardBansSchema,
	includePromosSchema,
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
import {
	keepOneStandalone,
	toggleOwnedExpansion,
} from "../../utils/ownedExpansions";
import { getExcludedIds, isPromoCard } from "../../utils/promoCards";
import { STORAGE_KEYS } from "../../utils/storageKeys";
import { PageShell } from "../ui/PageShell";
import { AppHeader } from "./AppHeader";
import { CardModal } from "./CardModal";
import { ExpeditionResults } from "./ExpeditionResults";
import { GenerateControls } from "./GenerateControls";
import type { SettingsTab } from "./SettingsModal";
import { SettingsSummary } from "./SettingsSummary";
import { SetupForm } from "./SetupForm";
import { UndoToast } from "./UndoToast";

// Modales lourdes (cartes de départ des mages, listes de cartes à bannir) :
// chargées à la première ouverture, hors du JS de démarrage. Le service worker
// les précharge, donc l'ouverture reste immédiate, même hors ligne.
const MageModal = lazy(() =>
	import("./MageModal").then((m) => ({ default: m.MageModal })),
);
const HistoryModal = lazy(() =>
	import("./HistoryModal").then((m) => ({ default: m.HistoryModal })),
);
const SettingsModal = lazy(() =>
	import("./SettingsModal").then((m) => ({ default: m.SettingsModal })),
);

const DEFAULT_SETUP: SetupConfig = {
	numPlayers: 2,
	extraMages: 2,
	battleCount: CAMPAIGN_LENGTH,
	tier: 1,
	marketResets: 1,
	cardRerolls: 2,
	removeExcess: true,
	xaxosOutcast: false,
	friendsFoes: false,
};

const GenExpedition: FC = () => {
	const [selectedCard, setSelectedCard] = useState<SupplyCard | null>(null);
	const [selectedMage, setSelectedMage] = useState<Mage | null>(null);
	const { value: setup, setValue: setSetup } = usePersistentState<SetupConfig>(
		STORAGE_KEYS.setup,
		DEFAULT_SETUP,
		{ schema: setupConfigSchema },
	);

	const { value: ownedExpansionsList, setValue: setOwnedExpansionsList } =
		usePersistentState<Expansion[]>(
			STORAGE_KEYS.ownedExpansions,
			// Créations non cochées d'office : elles ne s'imposent à personne.
			OFFICIAL_EXPANSIONS,
			{
				schema: ownedExpansionsSchema,
			},
		);
	const ownedExpansions = useMemo(
		() => new Set(ownedExpansionsList),
		[ownedExpansionsList],
	);
	// Une boîte autonome reste toujours cochée (cf. utils/ownedExpansions).
	const toggleExpansion = (expansion: Expansion): void =>
		setOwnedExpansionsList((prev) => toggleOwnedExpansion(prev, expansion));
	const setAllExpansions = (owned: boolean): void =>
		setOwnedExpansionsList((prev) =>
			owned ? [...ALL_EXPANSIONS] : keepOneStandalone(prev),
		);
	const [settingsTab, setSettingsTab] = useState<SettingsTab | null>(null);
	const [historyOpen, setHistoryOpen] = useState(false);

	const { value: cardBans, setValue: setCardBans } =
		usePersistentState<CardBans>(STORAGE_KEYS.cardBans, NO_CARD_BANS, {
			schema: cardBansSchema,
		});
	// Cartes promo : masquées par défaut, tirables seulement si le joueur les a.
	const { value: includePromos, setValue: setIncludePromos } =
		usePersistentState<boolean>(STORAGE_KEYS.includePromos, false, {
			schema: includePromosSchema,
		});
	const userBanned = useMemo(() => getBannedIds(cardBans), [cardBans]);
	const bannedCards = useMemo(
		() => getExcludedIds(userBanned, includePromos),
		[userBanned, includePromos],
	);
	// Le résumé ne compte que les bans du joueur, sur les cartes qu'il voit.
	const bannedOwnedCount = useMemo(
		() =>
			ALL_CARDS.filter(
				(card) =>
					userBanned.has(card.id) &&
					ownedExpansions.has(card.expansion) &&
					(includePromos || !isPromoCard(card)),
			).length,
		[userBanned, ownedExpansions, includePromos],
	);

	const market = useMarket();
	const {
		expedition,
		warnings,
		dismissWarnings,
		generate,
		clear,
		undoable,
		undoLast,
		dismissUndo,
		history,
		...actions
	} = useExpedition(ownedExpansions, bannedCards);

	// Les relances tirent dans les boîtes et cartes autorisées actuelles : les
	// changer pendant une expédition la retire de l'écran (elle reste dans
	// l'historique), après confirmation.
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

	// Défilement vers les résultats après un tirage, une fois affichés ; pas à
	// la relecture d'une expédition enregistrée (rechargement de la page).
	const scrollToResults = useRef(false);
	const expeditionId = expedition?.id;
	useEffect(() => {
		if (!expeditionId || !scrollToResults.current) return;
		scrollToResults.current = false;
		// Défilement animé, sauf si le système demande de réduire les animations.
		const reduceMotion = window.matchMedia?.(
			"(prefers-reduced-motion: reduce)",
		).matches;
		document.getElementById("expedition-results")?.scrollIntoView({
			behavior: reduceMotion ? "auto" : "smooth",
			block: "start",
		});
	}, [expeditionId]);

	const handleGenerate = (): void => {
		scrollToResults.current = true;
		generate(setup, market.marketConfig);
	};

	return (
		<PageShell>
			<AppHeader
				onOpenSettings={() => setSettingsTab("boxes")}
				onOpenHistory={() => setHistoryOpen(true)}
			/>

			<SettingsSummary
				ownedCount={ownedExpansions.size}
				bannedCount={bannedOwnedCount}
				marketName={market.selectedMarketName}
				onOpen={setSettingsTab}
			/>

			<SetupForm setup={setup} onChange={setSetup} />

			<GenerateControls
				setup={setup}
				hasExpedition={expedition !== null}
				onGenerate={handleGenerate}
				warnings={warnings}
				onDismissWarnings={dismissWarnings}
			/>

			{expedition && (
				<ExpeditionResults
					expedition={expedition}
					actions={actions}
					replaceOnReroll={setup.removeExcess}
					onCardClick={setSelectedCard}
					onMageClick={setSelectedMage}
				/>
			)}

			<UndoToast action={undoable} onUndo={undoLast} onDismiss={dismissUndo} />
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
				{historyOpen && (
					<HistoryModal
						history={history}
						onClose={() => setHistoryOpen(false)}
						onShown={() => {
							setHistoryOpen(false);
							scrollToResults.current = true;
						}}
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
						onResetCardBans={() => guardChange(() => setCardBans(NO_CARD_BANS))}
						includePromos={includePromos}
						onIncludePromosChange={(include) =>
							guardChange(() => setIncludePromos(include))
						}
						expeditionInProgress={expedition !== null}
						pendingChange={pendingChange !== null}
						onConfirmChange={confirmChange}
						onCancelChange={() => setPendingChange(null)}
						market={market}
					/>
				)}
			</Suspense>
		</PageShell>
	);
};

export default GenExpedition;
