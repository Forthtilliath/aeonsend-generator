import { TriangleAlert } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { STORAGE_KEYS } from "../utils/storageKeys";
import { Button } from "./ui/Button";

interface AppErrorBoundaryProps {
	children: ReactNode;
	/** Rechargement de la page, remplaçable dans les tests. */
	reload?: () => void;
}

interface AppErrorBoundaryState {
	failed: boolean;
}

/**
 * Filet de sécurité autour de l'app : une exception au rendu affiche un message
 * et deux issues (recharger, ou repartir des réglages par défaut si une valeur
 * enregistrée est en cause) au lieu d'une page blanche.
 */
export class AppErrorBoundary extends Component<
	AppErrorBoundaryProps,
	AppErrorBoundaryState
> {
	state: AppErrorBoundaryState = { failed: false };

	static getDerivedStateFromError(): AppErrorBoundaryState {
		return { failed: true };
	}

	componentDidCatch(error: Error, info: ErrorInfo): void {
		console.error("Erreur d'affichage :", error, info.componentStack);
	}

	private reload = (): void =>
		(this.props.reload ?? (() => window.location.reload()))();

	private resetAndReload = (): void => {
		for (const key of Object.values(STORAGE_KEYS)) {
			localStorage.removeItem(key);
		}
		this.reload();
	};

	render(): ReactNode {
		if (!this.state.failed) return this.props.children;
		return (
			<main className="min-h-dvh grid place-items-center px-4 text-bone-100">
				<div
					role="alert"
					className="rune-panel max-w-md p-6 text-center space-y-4"
				>
					<TriangleAlert
						className="mx-auto h-8 w-8 text-ember-300"
						aria-hidden="true"
					/>
					<h1 className="font-display text-xl">Une brèche s'est ouverte…</h1>
					<p className="text-sm text-bone-300">
						L'application a rencontré une erreur. Rechargez la page ; si
						l'erreur revient, réinitialisez les réglages enregistrés sur cet
						appareil (boîtes, cartes bannies, marchés, expédition en cours et
						historique des expéditions).
					</p>
					<div className="flex flex-wrap justify-center gap-2">
						<Button variant="secondary" onClick={this.reload}>
							Recharger la page
						</Button>
						<Button variant="danger" onClick={this.resetAndReload}>
							Réinitialiser les réglages
						</Button>
					</div>
				</div>
			</main>
		);
	}
}
