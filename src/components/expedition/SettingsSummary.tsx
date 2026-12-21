import { Ban, type LucideIcon, Package, Pencil, Store } from "lucide-react";
import type { ReactNode } from "react";
import { ALL_EXPANSIONS } from "../../data/expansions";
import type { SettingsTab } from "./SettingsModal";

interface SettingsSummaryProps {
	ownedCount: number;
	/** Cartes bannies parmi celles des boîtes possédées. */
	bannedCount: number;
	marketName: string;
	onOpen: (tab: SettingsTab) => void;
}

interface SummaryChipProps {
	icon: LucideIcon;
	label: string;
	warn?: boolean;
	onClick: () => void;
	children: ReactNode;
}

/**
 * Pastille cliquable : libellé, valeur en cours et accès à l'onglet. Son nom
 * accessible reprend le texte affiché (« Boîtes 21 / 21, modifier »), comme
 * le demande la règle « libellé dans le nom » (WCAG 2.5.3).
 */
const SummaryChip = ({
	icon: Icon,
	label,
	warn = false,
	onClick,
	children,
}: SummaryChipProps) => (
	<button
		type="button"
		onClick={onClick}
		className={`summary-chip group ${warn ? "summary-chip--warn" : ""}`}
	>
		<Icon className="w-4 h-4 shrink-0 summary-chip__icon" aria-hidden="true" />
		<span className="summary-chip__label">{label}</span>
		<span className="summary-chip__value">{children}</span>
		<span className="sr-only">, modifier</span>
		<Pencil
			className="w-3.5 h-3.5 shrink-0 opacity-50 group-hover:opacity-100 transition-opacity"
			aria-hidden="true"
		/>
	</button>
);

/** Rappel des réglages en cours, chacun avec un accès direct à son onglet. */
export const SettingsSummary = ({
	ownedCount,
	bannedCount,
	marketName,
	onOpen,
}: SettingsSummaryProps) => (
	<div className="flex flex-wrap justify-center gap-2">
		<SummaryChip
			icon={Package}
			label="Boîtes"
			warn={ownedCount === 0}
			onClick={() => onOpen("boxes")}
		>
			{ownedCount === 0 ? (
				"Aucune"
			) : (
				<>
					{ownedCount}
					<span className="text-bone-400"> / {ALL_EXPANSIONS.length}</span>
				</>
			)}
		</SummaryChip>
		<SummaryChip icon={Ban} label="Bannies" onClick={() => onOpen("cards")}>
			{bannedCount === 0 ? "Aucune" : bannedCount}
		</SummaryChip>
		<SummaryChip icon={Store} label="Marché" onClick={() => onOpen("market")}>
			{marketName}
		</SummaryChip>
	</div>
);
