import { RefreshCw } from "lucide-react";
import { Button } from "./ui/Button";

interface UpdateBannerProps {
	onUpdate: () => void;
	onDismiss: () => void;
}

/**
 * Bandeau « nouvelle version » : la mise à jour attend l'accord du joueur au
 * lieu de recharger la page en pleine partie. L'expédition en cours est
 * enregistrée, donc conservée au rechargement.
 */
export const UpdateBanner = ({ onUpdate, onDismiss }: UpdateBannerProps) => (
	<div
		role="status"
		className="fixed inset-x-0 bottom-0 z-40 p-3 flex justify-center pointer-events-none"
	>
		<div className="rune-panel pointer-events-auto w-full max-w-xl p-3 flex flex-wrap items-center justify-between gap-3 text-sm">
			<p className="flex items-center gap-2 text-bone-100">
				<RefreshCw className="h-4 w-4 shrink-0 text-aether-300" />
				Nouvelle version disponible. Votre expédition sera conservée.
			</p>
			<div className="flex gap-2">
				<Button variant="ghost" size="sm" onClick={onDismiss}>
					Plus tard
				</Button>
				<Button variant="secondary" size="sm" onClick={onUpdate}>
					Mettre à jour
				</Button>
			</div>
		</div>
	</div>
);
