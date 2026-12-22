import type { HistoryEntry } from "../../schemas/history";
import type { Expedition } from "../../types";
import { plural } from "../../utils/helpers";
import { RESULT_LABELS } from "../../utils/history";
import { revealedBattleCount } from "../../utils/reveal";

interface HistoryEntryDetailsProps {
	expedition: Expedition;
	entry: HistoryEntry;
}

const TERM = "text-bone-400";

/** Contenu d'une expédition passée, replié par défaut. */
export const HistoryEntryDetails = ({
	expedition,
	entry,
}: HistoryEntryDetailsProps) => {
	// Suite de la campagne cachée tant que la Némésis n'est pas vaincue.
	const revealed = revealedBattleCount(expedition.battles);
	const hidden = expedition.battles.length - revealed;
	return (
		<details className="mt-2 text-sm">
			<summary className="cursor-pointer text-aether-300 hover:text-aether-200">
				Détails
			</summary>
			<p className="mt-2 text-bone-300">
				<span className={TERM}>Boîtes : </span>
				{entry.expansions.join(", ")}
			</p>
			<ol className="mt-2 space-y-2">
				{expedition.battles.slice(0, revealed).map((battle) => (
					<li key={battle.number} className="border-l-2 border-abyss-600 pl-2">
						<p className="font-semibold text-bone-100">
							Affrontement {battle.number} · palier {battle.tier} :{" "}
							{battle.nemesis.name}
							{battle.result && (
								<span className="font-normal text-bone-300">
									{" "}
									({RESULT_LABELS[battle.result]})
								</span>
							)}
						</p>
						<p className="text-bone-300">
							<span className={TERM}>Mages : </span>
							{battle.mages
								.map((mage) =>
									battle.team?.includes(mage.id)
										? `${mage.name} (retenu)`
										: mage.name,
								)
								.join(", ")}
						</p>
						{(battle.friend || battle.foe) && (
							<p className="text-bone-300">
								{battle.friend && (
									<>
										<span className={TERM}>Ami : </span>
										{battle.friend.name}
										{battle.foe && " · "}
									</>
								)}
								{battle.foe && (
									<>
										<span className={TERM}>Ennemi : </span>
										{battle.foe.name}
									</>
								)}
							</p>
						)}
						<p className="text-bone-300">
							<span className={TERM}>Marché : </span>
							{battle.supply.map((card) => card.name).join(", ")}
						</p>
					</li>
				))}
			</ol>
			{hidden > 0 && (
				<p className="mt-2 italic text-bone-400">
					Encore {hidden} {plural(hidden, "affrontement")}{" "}
					{plural(hidden, "caché")} jusqu'à la victoire.
				</p>
			)}
		</details>
	);
};
