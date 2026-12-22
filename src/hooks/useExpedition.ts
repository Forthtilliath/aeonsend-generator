import { usePersistentState } from "@forthtilliath/react-kit/usePersistentState";
import { useMemo, useState } from "react";
import {
	fromStoredExpedition,
	type StoredExpedition,
	storedExpeditionSchema,
	toStoredExpedition,
} from "../schemas/expedition";
import type {
	Battle,
	BattleResult,
	Expansion,
	Expedition,
	FriendFoeKind,
	MarketCondition,
	SetupConfig,
} from "../types";
import { buildExpedition, pickReplacementFriendFoe } from "../utils/expedition";
import { STORAGE_KEYS } from "../utils/storageKeys";
import {
	generateSupply,
	getIncompleteMarketWarning,
	removeSupplyCard,
	rerollSupplyCard,
} from "../utils/supply";
import { useExpeditionHistory } from "./useExpeditionHistory";

const NO_EXPEDITION: StoredExpedition | null = null;

/** Affrontements révélés : jamais moins qu'avant, jamais plus que tirés. */
const revealedAfter = (expedition: Expedition, wanted: number): number =>
	Math.min(
		expedition.battles.length,
		Math.max(expedition.revealedBattles ?? 1, wanted),
	);

/**
 * Campagne tirée et actions sur les marchés de chaque affrontement. Elle est
 * enregistrée sur l'appareil (forme réduite, validée par zod à la relecture) :
 * un rechargement de page en pleine partie ne la perd pas.
 */
export const useExpedition = (
	ownedExpansions: ReadonlySet<Expansion>,
	bannedCards: ReadonlySet<string>,
) => {
	const { value: stored, setValue: setStored } = usePersistentState(
		STORAGE_KEYS.expedition,
		NO_EXPEDITION,
		{ schema: storedExpeditionSchema },
	);
	const expedition = useMemo(
		() => (stored ? fromStoredExpedition(stored) : null),
		[stored],
	);
	const [warnings, setWarnings] = useState<string[]>([]);
	/** Dernier retrait ou relance de carte, annulable : l'état d'avant. */
	const [undo, setUndo] = useState<{
		label: string;
		previous: StoredExpedition;
	} | null>(null);

	/** Affiche une expédition déjà enregistrée (historique) ou plus rien. */
	const show = (next: StoredExpedition | null): void => {
		setStored(next);
		setUndo(null);
	};
	const save = (next: Expedition | null): void =>
		show(next ? toStoredExpedition(next) : null);
	const history = useExpeditionHistory(stored, show, ownedExpansions);

	/**
	 * Applique `update` à l'affrontement `index` ; `false` si rien ne change.
	 * Les actions partent d'un clic : `expedition` est à jour à chaque appel.
	 */
	const updateBattle = (
		index: number,
		update: (battle: Battle, expedition: Expedition) => Battle | null,
	): boolean => {
		const battle = expedition?.battles[index];
		if (!expedition || !battle) return false;
		const next = update(battle, expedition);
		if (!next) return false;
		const battles = expedition.battles.map((b, i) => (i === index ? next : b));
		save({ ...expedition, battles });
		return true;
	};

	/** Comme `updateBattle`, en gardant l'état d'avant pour « Annuler ». */
	const updateUndoable = (
		label: string,
		index: number,
		update: (battle: Battle, expedition: Expedition) => Battle | null,
	): void => {
		const previous = stored;
		if (updateBattle(index, update) && previous) setUndo({ label, previous });
	};

	const generate = (setup: SetupConfig, marketConfig: MarketCondition[]) => {
		const result = buildExpedition(
			setup,
			marketConfig,
			ownedExpansions,
			bannedCards,
		);
		save(result.expedition);
		setWarnings(result.warnings);
	};

	const resetMarket = (index: number) => {
		const battle = expedition?.battles[index];
		if (!expedition || !battle || battle.remainingResets <= 0) return;
		const supply = generateSupply(expedition.marketConfig, {
			ownedExpansions,
			xaxosOutcast: expedition.xaxosOutcast,
			bannedCards,
		});
		updateBattle(index, (current) => ({
			...current,
			supply,
			remainingResets: current.remainingResets - 1,
		}));
		const warning = getIncompleteMarketWarning(
			[supply.length],
			expedition.marketConfig.length,
		);
		if (warning) {
			setWarnings((prev) =>
				prev.includes(warning) ? prev : [...prev, warning],
			);
		}
	};

	const rerollCard = (index: number, position: number, replace: boolean) =>
		updateUndoable("Carte relancée.", index, (battle, { xaxosOutcast }) => {
			if (battle.remainingRerolls <= 0) return null;
			const supply = rerollSupplyCard(battle.supply, position, replace, {
				ownedExpansions,
				xaxosOutcast,
				bannedCards,
			});
			return supply
				? { ...battle, supply, remainingRerolls: battle.remainingRerolls - 1 }
				: null;
		});

	/** Remplace l'ami ou l'ennemi de l'affrontement (annulable, sans compteur). */
	const rerollFriendFoe = (index: number, kind: FriendFoeKind) =>
		updateUndoable(
			kind === "friend" ? "Ami relancé." : "Ennemi relancé.",
			index,
			(battle, { battles }) => {
				if (!battle[kind]) return null;
				const next = pickReplacementFriendFoe(
					battles,
					index,
					kind,
					ownedExpansions,
				);
				if (!next) return null;
				return kind === "friend"
					? { ...battle, friend: next }
					: { ...battle, foe: next };
			},
		);

	const removeCard = (index: number, position: number) =>
		updateUndoable("Carte retirée.", index, (battle) => ({
			...battle,
			supply: removeSupplyCard(battle.supply, position),
		}));

	/**
	 * Issue de l'affrontement ; `null` l'efface (pas encore joué). En campagne
	 * pas à pas, une victoire révèle l'affrontement suivant.
	 */
	const setResult = (index: number, result: BattleResult | null) => {
		if (!expedition?.battles[index]) return;
		const battles = expedition.battles.map((battle, i) => {
			if (i !== index) return battle;
			const { result: _, ...rest } = battle;
			return result ? { ...rest, result } : rest;
		});
		save({
			...expedition,
			battles,
			...(expedition.revealedBattles !== undefined &&
				result === "victory" && {
					revealedBattles: revealedAfter(expedition, index + 2),
				}),
		});
	};

	/** Campagne pas à pas : révèle l'affrontement suivant sans attendre. */
	const revealNext = () => {
		if (expedition?.revealedBattles === undefined) return;
		save({
			...expedition,
			revealedBattles: revealedAfter(
				expedition,
				expedition.revealedBattles + 1,
			),
		});
	};

	/**
	 * Mages en surnombre : retient le mage dans l'équipe ou l'en retire. Une
	 * équipe complète (un mage par joueur) n'en accepte pas d'autre.
	 */
	const toggleTeamMage = (index: number, mageId: string) =>
		updateBattle(index, ({ team: current = [], ...battle }, { numPlayers }) => {
			if (current.includes(mageId)) {
				const team = current.filter((id) => id !== mageId);
				return team.length > 0 ? { ...battle, team } : battle;
			}
			if (current.length >= numPlayers) return null;
			if (!battle.mages.some((mage) => mage.id === mageId)) return null;
			return { ...battle, team: [...current, mageId] };
		});

	return {
		history,
		expedition,
		warnings,
		dismissWarnings: () => setWarnings([]),
		/** Efface l'expédition (boîtes ou cartes bannies changées entre-temps). */
		clear: () => {
			save(null);
			setWarnings([]);
		},
		generate,
		resetMarket,
		rerollCard,
		rerollFriendFoe,
		removeCard,
		setResult,
		revealNext,
		toggleTeamMage,
		/** Dernière action annulable (nouvel objet à chaque action), ou `null`. */
		undoable: undo,
		/** Rétablit l'expédition d'avant le dernier retrait ou la dernière relance. */
		undoLast: () => {
			if (!undo) return;
			setStored(undo.previous);
			setUndo(null);
		},
		dismissUndo: () => setUndo(null),
	};
};
