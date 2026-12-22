import { Skull, Trophy } from "lucide-react";
import type { BattleResult } from "../../types";
import { RESULT_LABELS } from "../../utils/history";

interface BattleResultPickerProps {
	result: BattleResult | undefined;
	/** `null` : l'issue est effacée (nouveau clic sur le choix actif). */
	onChange: (result: BattleResult | null) => void;
}

const OPTIONS = [
	{
		value: "victory",
		Icon: Trophy,
		active: "border-aether-400 bg-aether-500 text-abyss-950",
	},
	{
		value: "defeat",
		Icon: Skull,
		active: "border-ember-400 bg-ember-800 text-bone-50",
	},
] as const;

/** Issue de l'affrontement, gardée dans l'historique. */
export const BattleResultPicker = ({
	result,
	onChange,
}: BattleResultPickerProps) => (
	<fieldset className="battle-result mt-4 flex flex-col gap-2 border-t border-abyss-600/60 pt-3 sm:flex-row sm:items-center">
		<legend className="sr-only">Issue de l'affrontement</legend>
		<span aria-hidden="true" className="text-sm text-bone-300 sm:mr-auto">
			Issue de l'affrontement
		</span>
		<div className="flex gap-2">
			{OPTIONS.map(({ value, Icon, active }) => {
				const selected = result === value;
				return (
					<button
						key={value}
						type="button"
						aria-pressed={selected}
						onClick={() => onChange(selected ? null : value)}
						className={`flex flex-1 items-center justify-center gap-1 rounded-full sm:flex-none border px-3 py-1 text-sm font-semibold transition-colors ${
							selected
								? active
								: "border-abyss-500 text-bone-300 hover:border-bone-400 hover:text-bone-50"
						}`}
					>
						<Icon className="h-4 w-4" aria-hidden="true" />
						{RESULT_LABELS[value]}
					</button>
				);
			})}
		</div>
	</fieldset>
);
