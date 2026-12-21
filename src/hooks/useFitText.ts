import { useLayoutEffect, useRef } from "react";

// En centièmes entiers : 1,4 − 13 × 0,05 ne tombe pas pile sur 0,75 en
// virgule flottante, et le dernier pas jusqu'à 0,70 serait refusé.
/** Plus grand agrandissement : un texte court remplit mieux son cadre. */
const MAX_FIT = 140;
/** Plus petite réduction du texte : en dessous, il devient illisible. */
const MIN_FIT = 70;
const STEP = 5;

/**
 * Ajuste le texte à un cadre de hauteur fixe (une carte au format imposé) :
 * garde la plus grande taille (par pas de 5 %) à laquelle il tient, trouvée
 * par dichotomie (4 mesures au plus au lieu de 14 : chaque mesure force un
 * calcul de mise en page, et un marché affiche des dizaines de cartes). Pose
 * `--fit` (1 = taille normale) sur l'élément, que le CSS applique à la taille
 * de police. Si le texte ne tient toujours pas à la plus petite taille, pose
 * `data-overflow` (le cadre défile).
 * Recalculé quand le cadre change de taille ou que `content` change.
 */
export const useFitText = <T extends HTMLElement>(content: unknown) => {
	const ref = useRef<T>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: `content` sert seulement à relancer le calcul
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;

		const overflows = () => el.scrollHeight > el.clientHeight + 1;
		const fitsAt = (scale: number) => {
			el.style.setProperty("--fit", (scale / 100).toFixed(2));
			return !overflows();
		};
		const fit = () => {
			// Cas le plus courant (texte court) : une seule mesure.
			let best = MAX_FIT;
			if (!fitsAt(MAX_FIT)) {
				// Plus grand pas qui tient entre MIN_FIT et MAX_FIT − STEP ; à défaut,
				// MIN_FIT, et le texte déborde.
				best = MIN_FIT;
				let low = 0;
				let high = (MAX_FIT - MIN_FIT) / STEP - 1;
				while (low <= high) {
					const middle = (low + high) >> 1;
					const scale = MIN_FIT + middle * STEP;
					if (fitsAt(scale)) {
						best = scale;
						low = middle + 1;
					} else high = middle - 1;
				}
			}
			const overflow = !fitsAt(best);
			el.toggleAttribute("data-overflow", overflow);
			// Cadre qui défile hors d'un bouton : atteignable au clavier.
			if (overflow && !el.closest("button")) el.tabIndex = 0;
			else el.removeAttribute("tabindex");
		};

		fit();
		// Les polices des cartes arrivent souvent après le premier calcul : le
		// cadre garde sa taille, seul cet événement signale le changement. La
		// nouvelle police ne sert à la mise en page qu'à l'image suivante : mesurer
		// tout de suite donnerait encore les dimensions de la police de secours.
		let frame = 0;
		const refit = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(fit);
		};
		const fonts = typeof document === "undefined" ? undefined : document.fonts;
		fonts?.addEventListener("loadingdone", refit);
		// Seule la taille du cadre compte : changer la police ne la modifie pas.
		const observer =
			typeof ResizeObserver === "undefined"
				? undefined
				: new ResizeObserver(fit);
		observer?.observe(el);
		return () => {
			fonts?.removeEventListener("loadingdone", refit);
			cancelAnimationFrame(frame);
			observer?.disconnect();
		};
	}, [content]);

	return ref;
};
