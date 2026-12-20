import { type RefObject, useEffect, useRef } from "react";

/** Vues ouvertes par-dessus une modale, de la plus ancienne à la plus récente. */
const layers: RefObject<() => void>[] = [];

/**
 * Écouteur en phase de capture sur `window` : il passe avant celui de la
 * modale (`useKeyListener`, phase de bouillonnement) et l'empêche de se
 * déclencher, pour qu'Échap ne ferme que la vue la plus récente.
 */
const handleKeyDown = (event: KeyboardEvent): void => {
	const top = layers.at(-1);
	if (event.key !== "Escape" || !top) return;
	event.stopImmediatePropagation();
	top.current();
};

/**
 * Échap ferme d'abord cette vue (carte ou brèche agrandie dans une modale),
 * puis, à l'appui suivant, la modale elle-même. Actif tant que le composant
 * est monté.
 */
export const useEscapeLayer = (onEscape: () => void): void => {
	const onEscapeRef = useRef(onEscape);
	useEffect(() => {
		onEscapeRef.current = onEscape;
	}, [onEscape]);

	useEffect(() => {
		layers.push(onEscapeRef);
		if (layers.length === 1) {
			window.addEventListener("keydown", handleKeyDown, { capture: true });
		}
		return () => {
			layers.splice(layers.indexOf(onEscapeRef), 1);
			if (layers.length === 0) {
				window.removeEventListener("keydown", handleKeyDown, { capture: true });
			}
		};
	}, []);
};
