import type { PowerPhase } from "../types";

/**
 * Moment où le pouvoir d'un mage peut être utilisé, tel qu'écrit sur les
 * plateaux français (« S'active durant votre phase principale »). Les trois
 * dernières phases n'apparaissent que sur des plateaux anglais : même tournure.
 */
export const PHASE_LABELS: Record<PowerPhase, string> = {
	nemesesDraw: "S'active durant la phase de pioche de la némésis",
	currentPlayerMain: "S'active durant votre phase principale",
	anyPlayerMain: "S'active durant la phase principale d'un joueur",
	turnOrderDraw: "S'active au moment où une carte Ordre du tour est révélée",
	currentPlayerMainOrIncantation:
		"S'active durant votre phase principale ou d'incantation",
	allyPlayerMain: "S'active durant la phase principale d'un allié",
	currentPlayerEndDraw: "S'active à la fin de votre phase de pioche",
	currentPlayerCasting: "S'active durant votre phase d'incantation",
	allyPlayerCasting: "S'active durant la phase d'incantation d'un allié",
	currentPlayerTurn: "S'active durant votre tour",
	turnOrderShuffle: "S'active après le mélange du paquet d'ordre du tour",
};
