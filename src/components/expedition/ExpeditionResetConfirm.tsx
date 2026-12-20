import { TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useEscapeLayer } from "../../hooks/useEscapeLayer";
import { Button } from "../ui/Button";

interface ExpeditionResetConfirmProps {
	onConfirm: () => void;
	onCancel: () => void;
}

/**
 * Confirmation avant de changer les boîtes ou les cartes bannies alors qu'une
 * expédition est affichée : ses relances tireraient dans la nouvelle sélection,
 * elle est donc effacée. Échap annule.
 */
export const ExpeditionResetConfirm = ({
	onConfirm,
	onCancel,
}: ExpeditionResetConfirmProps) => {
	const titleId = useId();
	const textId = useId();
	const ref = useRef<HTMLDivElement>(null);
	useEscapeLayer(onCancel);

	// Focus sur « Annuler » : le choix sans perte.
	useEffect(() => {
		ref.current?.querySelector("button")?.focus();
	}, []);

	return (
		<div
			ref={ref}
			role="alertdialog"
			aria-labelledby={titleId}
			aria-describedby={textId}
			className="mb-4 rounded-[3px] border border-ember-600/60 bg-ember-950/80 p-3 text-sm text-ember-200"
		>
			<p
				id={titleId}
				className="flex items-center gap-2 font-semibold text-bone-50"
			>
				<TriangleAlert className="h-4 w-4 shrink-0" />
				Effacer l'expédition en cours ?
			</p>
			<p id={textId} className="mt-1">
				Les relances et réinitialisations du marché tirent dans vos boîtes et
				vos cartes autorisées. Ce changement efface donc l'expédition générée :
				il faudra la générer de nouveau.
			</p>
			<div className="mt-3 flex flex-wrap justify-end gap-2">
				<Button variant="ghost" size="sm" onClick={onCancel}>
					Annuler
				</Button>
				<Button variant="danger" size="sm" onClick={onConfirm}>
					Effacer et appliquer
				</Button>
			</div>
		</div>
	);
};
