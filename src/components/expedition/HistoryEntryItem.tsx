import { Play, RotateCcw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { fromStoredExpedition } from "../../schemas/expedition";
import type { HistoryEntry } from "../../schemas/history";
import { plural } from "../../utils/helpers";
import { countResults, entryStatus } from "../../utils/history";
import { revealedBattleCount } from "../../utils/reveal";
import { Button } from "../ui/Button";
import { HistoryEntryDetails } from "./HistoryEntryDetails";

interface HistoryEntryItemProps {
	entry: HistoryEntry;
	/** Expédition affichée sous le formulaire en ce moment. */
	isCurrent: boolean;
	onResume: () => void;
	onReplay: () => void;
	onRemove: () => void;
}

const DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", {
	dateStyle: "medium",
	timeStyle: "short",
});

const BADGE = "rounded-full border px-2 py-0.5 text-xs";

/** Une expédition passée : résumé, détails dépliables et actions. */
export const HistoryEntryItem = ({
	entry,
	isCurrent,
	onResume,
	onReplay,
	onRemove,
}: HistoryEntryItemProps) => {
	const [confirming, setConfirming] = useState(false);
	const expedition = useMemo(
		() => fromStoredExpedition(entry.expedition),
		[entry.expedition],
	);
	const { battles, numPlayers } = expedition;
	const revealed = revealedBattleCount(battles);
	const { victories, defeats } = countResults(entry);
	const won = entryStatus(entry) === "won";

	return (
		<li className="rounded-[3px] border border-abyss-600 bg-abyss-900/70 p-3">
			<div className="flex flex-wrap items-center gap-2">
				<p className="mr-auto font-semibold text-bone-50">
					{DATE_FORMAT.format(entry.createdAt)}
				</p>
				{isCurrent && (
					<span className={`${BADGE} border-aether-500 text-aether-200`}>
						Affichée
					</span>
				)}
				<span
					className={`${BADGE} ${
						won
							? "border-aether-400 bg-aether-900/60 text-aether-200"
							: "border-abyss-500 text-bone-300"
					}`}
				>
					{won ? "Gagnée" : "En cours"}
				</span>
			</div>
			<p className="mt-1 text-sm text-bone-300">
				{battles.length > 1
					? `Campagne de ${battles.length}`
					: "Affrontement unique"}{" "}
				· {numPlayers} {plural(numPlayers, "joueur")} · {victories}{" "}
				{plural(victories, "victoire")}, {defeats} {plural(defeats, "défaite")}
			</p>
			<p className="mt-1 text-sm text-bone-100">
				{battles
					// Suite de la campagne cachée tant que la Némésis n'est pas vaincue.
					.map((battle, i) => (i < revealed ? battle.nemesis.name : "?"))
					.join(" → ")}
			</p>

			<HistoryEntryDetails expedition={expedition} entry={entry} />

			{confirming ? (
				<div
					role="alertdialog"
					aria-label="Supprimer cette expédition ?"
					className="mt-3 rounded-[3px] border border-ember-600/60 bg-ember-950/80 p-2 text-sm text-ember-200"
				>
					<p>
						Supprimer cette expédition de l'historique ?
						{isCurrent && " Elle disparaîtra aussi de l'écran."}
					</p>
					<div className="mt-2 flex justify-end gap-2">
						<Button
							variant="ghost"
							size="sm"
							onClick={() => setConfirming(false)}
						>
							Annuler
						</Button>
						<Button variant="danger" size="sm" onClick={onRemove}>
							Supprimer
						</Button>
					</div>
				</div>
			) : (
				<div className="mt-3 flex flex-wrap gap-2">
					<Button
						variant="secondary"
						size="sm"
						onClick={onResume}
						disabled={isCurrent}
						title="Afficher l'expédition là où vous en étiez"
					>
						<Play className="h-4 w-4" aria-hidden="true" />
						Reprendre
					</Button>
					<Button
						variant="secondary"
						size="sm"
						onClick={onReplay}
						title="Même expédition, issues effacées, relances rendues"
					>
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
						Rejouer
					</Button>
					<Button
						variant="ghost"
						size="sm"
						className="ml-auto"
						onClick={() => setConfirming(true)}
					>
						<Trash2 className="h-4 w-4" aria-hidden="true" />
						Supprimer
					</Button>
				</div>
			)}
		</li>
	);
};
