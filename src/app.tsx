import { lazy, Suspense, useEffect } from "react";
import GenExpedition from "./components/expedition/GenExpedition";
import { useHashRoute } from "./hooks/useHashRoute";

// Page de consultation, rarement ouverte : chargée à la demande.
const BoxContentsPage = lazy(() =>
	import("./components/boxes/BoxContentsPage").then((m) => ({
		default: m.BoxContentsPage,
	})),
);

export function App() {
	const route = useHashRoute();

	// Chaque page s'ouvre en haut, comme une page web classique.
	// biome-ignore lint/correctness/useExhaustiveDependencies: déclenché par le changement de page
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [route]);

	return route === "boxes" ? (
		<Suspense fallback={null}>
			<BoxContentsPage />
		</Suspense>
	) : (
		<GenExpedition />
	);
}
