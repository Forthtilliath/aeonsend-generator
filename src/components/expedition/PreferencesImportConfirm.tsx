import { Button } from "../ui/Button";

interface PreferencesImportConfirmProps {
	onApply: () => void;
	onKeep: () => void;
}

/** Après un import : remplacer ou non les réglages de l'appareil par ceux du fichier. */
export const PreferencesImportConfirm = ({
	onApply,
	onKeep,
}: PreferencesImportConfirmProps) => (
	<div
		role="alertdialog"
		aria-label="Appliquer les réglages du fichier ?"
		className="mt-2 rounded-[3px] border border-aether-600/60 bg-abyss-900/80 p-2 text-sm text-bone-200"
	>
		<p>
			Ce fichier contient aussi des réglages (boîtes possédées, cartes bannies,
			marchés, options de tirage). Remplacer ceux de cet appareil ?
		</p>
		<div className="mt-2 flex flex-wrap justify-end gap-2">
			<Button variant="ghost" size="sm" onClick={onKeep}>
				Garder les miens
			</Button>
			<Button variant="primary" size="sm" onClick={onApply}>
				Remplacer
			</Button>
		</div>
	</div>
);
