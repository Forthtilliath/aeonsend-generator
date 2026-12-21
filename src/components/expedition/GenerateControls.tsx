import { Sparkles, X } from "lucide-react";
import { useState } from "react";
import { CAMPAIGN_LENGTH } from "../../data/campaign";
import type { SetupConfig } from "../../types";
import { Button } from "../ui/Button";
import { ExpeditionResetConfirm } from "./ExpeditionResetConfirm";

interface GenerateControlsProps {
	setup: SetupConfig;
	noBoxSelected: boolean;
	/** Une expédition est affichée : la remplacer demande confirmation. */
	hasExpedition: boolean;
	onGenerate: () => void;
	onChooseBoxes: () => void;
	warnings: string[];
	onDismissWarnings: () => void;
}

/** Bouton de génération, confirmation de remplacement et avertissements du tirage. */
export const GenerateControls = ({
	setup,
	noBoxSelected,
	hasExpedition,
	onGenerate,
	onChooseBoxes,
	warnings,
	onDismissWarnings,
}: GenerateControlsProps) => {
	const [confirming, setConfirming] = useState(false);
	const generate = (): void => {
		setConfirming(false);
		onGenerate();
	};

	return (
		<>
			<Button
				onClick={() => (hasExpedition ? setConfirming(true) : generate())}
				variant="primary"
				size="lg"
				className="w-full"
				disabled={noBoxSelected}
				aria-describedby={noBoxSelected ? "no-box-hint" : undefined}
			>
				<Sparkles className="w-5 h-5" />
				{setup.battleCount === CAMPAIGN_LENGTH
					? `Générer une campagne de ${CAMPAIGN_LENGTH} affrontements`
					: `Générer un affrontement de palier ${setup.tier}`}
			</Button>

			{confirming && (
				<ExpeditionResetConfirm
					className=""
					title="Remplacer l'expédition en cours ?"
					confirmLabel="Générer à nouveau"
					onConfirm={generate}
					onCancel={() => setConfirming(false)}
				>
					L'expédition affichée, avec ses relances et réinitialisations du
					marché, sera remplacée par un nouveau tirage.
				</ExpeditionResetConfirm>
			)}

			{noBoxSelected && (
				<p id="no-box-hint" className="text-center text-sm text-ember-300">
					Aucune boîte sélectionnée : rien à tirer.{" "}
					<button
						type="button"
						onClick={onChooseBoxes}
						className="underline text-aether-300 hover:text-aether-200"
					>
						Choisir mes boîtes
					</button>
				</p>
			)}

			{warnings.length > 0 && (
				<div
					role="alert"
					className="bg-ember-950/80 border border-ember-600/60 rounded-[3px] p-3 text-sm text-ember-200 flex items-start justify-between gap-3"
				>
					<ul className="space-y-1">
						{warnings.map((w) => (
							<li key={w}>{w}</li>
						))}
					</ul>
					<button
						type="button"
						onClick={onDismissWarnings}
						className="text-ember-300 hover:text-bone-50 shrink-0"
						aria-label="Fermer l'avertissement"
					>
						<X className="w-4 h-4" />
					</button>
				</div>
			)}
		</>
	);
};
