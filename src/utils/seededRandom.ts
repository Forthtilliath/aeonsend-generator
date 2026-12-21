import type { Random } from "./helpers";

/**
 * Générateur à graine (mulberry32) : la même graine donne toujours la même
 * suite de nombres dans `[0, 1)`. Pour des tirages reproductibles (tests, et
 * plus tard liens de partage). Pas pour un usage cryptographique : l'app tire
 * par défaut avec `secureRandom`.
 */
export const createSeededRandom = (seed: number): Random => {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 0x1_0000_0000;
	};
};
