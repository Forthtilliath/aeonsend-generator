import { Library } from "lucide-react";
import {
	ALL_EXPANSIONS,
	CREATION_EXPANSIONS,
	EXPANSION_WAVES,
	waveBoxes,
} from "../../data/expansions";
import { BOXES_ROUTE } from "../../hooks/useHashRoute";
import type { Expansion } from "../../types";
import {
	isLastStandalone,
	isMinimalSelection,
} from "../../utils/ownedExpansions";

interface ExpansionSelectorProps {
	ownedExpansions: ReadonlySet<Expansion>;
	onToggle: (expansion: Expansion) => void;
	onSetAll: (owned: boolean) => void;
}

const LINK = "text-aether-300/90 hover:text-aether-200 disabled:opacity-40";
const STANDALONE_MARK = "text-aether-400";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const RULE_ID = "standalone-rule";
/** Repère des boîtes non officielles (créations de l'auteur de l'app). */
const CREATION_MARK = "✦";

/** Vagues officielles, puis une ligne pour les créations. */
const GROUPS = [
	...EXPANSION_WAVES.map((wave, index) => ({
		label: wave.label,
		mark: ROMAN[index] ?? String(index + 1),
		boxes: waveBoxes(wave),
		standalone: wave.standalone as Expansion | null,
	})),
	{
		label: "Créations (non officielles)",
		mark: CREATION_MARK,
		boxes: CREATION_EXPANSIONS,
		standalone: null,
	},
];

export const ExpansionSelector = ({
	ownedExpansions,
	onToggle,
	onSetAll,
}: ExpansionSelectorProps) => {
	const count = ownedExpansions.size;
	return (
		<section aria-label="Boîtes possédées">
			<div className="flex items-center justify-between gap-2 mb-2 text-sm">
				<span className="text-bone-400">
					{count} / {ALL_EXPANSIONS.length} sélectionnée{count > 1 ? "s" : ""}
				</span>
				<span className="flex gap-3">
					<button
						type="button"
						className={LINK}
						onClick={() => onSetAll(true)}
						disabled={count === ALL_EXPANSIONS.length}
					>
						Tout cocher
					</button>
					<button
						type="button"
						className={LINK}
						onClick={() => onSetAll(false)}
						disabled={isMinimalSelection(ownedExpansions)}
						aria-describedby={RULE_ID}
					>
						Tout décocher
					</button>
				</span>
			</div>
			<ul className="divide-y divide-abyss-700/70">
				{GROUPS.map((group) => (
					<li
						key={group.label}
						className="grid grid-cols-[2rem_1fr] items-start gap-2 py-2"
					>
						<span
							aria-hidden="true"
							className="pt-1.5 text-center font-display text-sm text-aether-300/80"
						>
							{group.mark}
						</span>
						<fieldset className="min-w-0">
							<legend className="sr-only">{group.label}</legend>
							<div className="flex flex-wrap gap-1.5">
								{group.boxes.map((expansion) => {
									const standalone = expansion === group.standalone;
									// Reste focalisable et lisible, mais ne se décoche pas.
									const locked = isLastStandalone(ownedExpansions, expansion);
									return (
										<button
											type="button"
											key={expansion}
											onClick={() => !locked && onToggle(expansion)}
											aria-pressed={ownedExpansions.has(expansion)}
											aria-disabled={locked || undefined}
											aria-describedby={locked ? RULE_ID : undefined}
											className={`rune-toggle min-h-8 px-2 py-1 text-xs ${standalone ? "font-bold" : "font-semibold"}`}
										>
											{standalone && (
												<span aria-hidden="true" className={STANDALONE_MARK}>
													◆{" "}
												</span>
											)}
											{expansion}
											{standalone && (
												<span className="sr-only"> (autonome)</span>
											)}
										</button>
									);
								})}
							</div>
						</fieldset>
					</li>
				))}
			</ul>
			<p id={RULE_ID} className="mt-1 text-xs text-bone-400">
				<span aria-hidden="true" className={STANDALONE_MARK}>
					◆
				</span>{" "}
				boîte autonome, jouable seule : au moins une reste cochée. Chiffres
				romains : vague de sortie.{" "}
				<span aria-hidden="true" className={STANDALONE_MARK}>
					{CREATION_MARK}
				</span>{" "}
				: créations non officielles, absentes de toute boîte du jeu.
			</p>
			<a
				href={BOXES_ROUTE}
				className="mt-3 inline-flex items-center gap-1.5 text-sm text-aether-300 underline hover:text-aether-200"
			>
				<Library aria-hidden="true" className="h-4 w-4" />
				Voir le contenu de chaque boîte
			</a>
		</section>
	);
};
