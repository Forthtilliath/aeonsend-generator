import { Undo2, X } from "lucide-react";
import { useEffect, useRef } from "react";

/** Durée d'affichage : de quoi voir l'erreur et cliquer, sans encombrer. */
export const UNDO_DELAY_MS = 8000;

interface UndoToastProps {
	/**
	 * Action annulable (« Carte retirée. ») ; rien n'est affiché si `null`.
	 * Un nouvel objet (nouvelle action, même libellé) relance le délai.
	 */
	action: { label: string } | null;
	onUndo: () => void;
	onDismiss: () => void;
}

/** Bandeau « Annuler » après un retrait ou une relance de carte. */
export const UndoToast = ({ action, onUndo, onDismiss }: UndoToastProps) => {
	// Dernier gestionnaire, sans relancer le délai à chaque rendu du parent.
	const dismiss = useRef(onDismiss);
	dismiss.current = onDismiss;
	useEffect(() => {
		if (!action) return;
		const timer = setTimeout(() => dismiss.current(), UNDO_DELAY_MS);
		return () => clearTimeout(timer);
	}, [action]);

	return (
		<div
			role="status"
			className="fixed inset-x-0 bottom-0 z-30 p-3 flex justify-center pointer-events-none"
		>
			{action && (
				<div className="rune-panel pointer-events-auto flex items-center gap-3 px-4 py-2 text-sm text-bone-100">
					<span>{action.label}</span>
					<button
						type="button"
						onClick={onUndo}
						className="flex items-center gap-1 font-semibold text-aether-300 hover:text-aether-200"
					>
						<Undo2 className="h-4 w-4" aria-hidden="true" />
						Annuler
					</button>
					<button
						type="button"
						onClick={onDismiss}
						className="text-bone-400 hover:text-bone-50"
						aria-label="Masquer"
					>
						<X className="h-4 w-4" />
					</button>
				</div>
			)}
		</div>
	);
};
