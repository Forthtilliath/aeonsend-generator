import {
	EXPANSION_WAVES,
	isCreation,
	isStandalone,
} from "../../data/expansions";
import type { Expansion } from "../../types";
import type { BoxContents } from "../../utils/boxContents";

interface BoxOverviewProps {
	boxes: BoxContents[];
	selected: Expansion;
	onSelect: (expansion: Expansion) => void;
}

const waveOf = (expansion: Expansion): string =>
	isCreation(expansion)
		? "Créations (non officielles)"
		: (EXPANSION_WAVES.find(
				(wave) =>
					wave.standalone === expansion || wave.expansions.includes(expansion),
			)?.label ?? "Hors vague");

/** Un zéro saute aux yeux : élément peut-être oublié dans les données. */
const Count = ({ value, extra = 0 }: { value: number; extra?: number }) => (
	<td
		className={`whitespace-nowrap px-1 py-1.5 text-right tabular-nums sm:px-2 ${value === 0 ? "text-ember-300" : "text-bone-200"}`}
	>
		{value}
		{/* Cartes promo, à part : le total se compare au contenu officiel. */}
		{extra > 0 && (
			<span className="text-xs text-aether-300">
				{" "}
				+{extra}
				<span className="sr-only"> promo</span>
			</span>
		)}
	</td>
);

/** Amis et ennemis : la plupart des boîtes n'en ont pas, un zéro est normal. */
const FriendFoeCount = ({
	friends,
	foes,
}: {
	friends: number;
	foes: number;
}) => (
	<td className="px-1 py-1.5 text-right tabular-nums text-bone-200 sm:px-2">
		{friends + foes === 0 ? (
			<span className="text-bone-500">
				<span aria-hidden="true">–</span>
				<span className="sr-only">aucun</span>
			</span>
		) : (
			`${friends}/${foes}`
		)}
	</td>
);

/** Nombre de mages, de Némésis, d'amis et ennemis et de cartes de chaque boîte. */
export const BoxOverview = ({
	boxes,
	selected,
	onSelect,
}: BoxOverviewProps) => {
	// Lignes groupées par vague, dans l'ordre de sortie.
	const groups = new Map<string, BoxContents[]>();
	for (const box of boxes) {
		const wave = waveOf(box.expansion);
		groups.set(wave, [...(groups.get(wave) ?? []), box]);
	}
	return (
		<div className="rune-panel p-2 md:p-4 overflow-x-auto">
			<table className="w-full text-sm">
				<caption className="sr-only">
					Nombre d'éléments par boîte ; un nom ouvre le détail de la boîte
				</caption>
				<thead>
					<tr className="text-xs text-bone-400 sm:uppercase">
						<th
							scope="col"
							className="px-1 py-1.5 text-left font-normal sm:px-2"
						>
							Boîte
						</th>
						<th
							scope="col"
							className="px-1 py-1.5 text-right font-normal sm:px-2"
						>
							Mages
						</th>
						<th
							scope="col"
							className="px-1 py-1.5 text-right font-normal sm:px-2"
						>
							Némésis
						</th>
						<th
							scope="col"
							className="px-1 py-1.5 text-right font-normal sm:px-2"
						>
							<abbr title="Amis / ennemis" className="no-underline">
								A/E
							</abbr>
						</th>
						<th
							scope="col"
							className="px-1 py-1.5 text-right font-normal sm:px-2"
						>
							Cartes
						</th>
					</tr>
				</thead>
				{[...groups].map(([wave, rows]) => (
					<tbody key={wave} className="border-t border-abyss-700/70">
						<tr>
							<th
								scope="rowgroup"
								colSpan={5}
								className="px-1 pt-2 pb-1 text-left sm:px-2 font-display text-xs text-aether-300/80"
							>
								{wave}
							</th>
						</tr>
						{rows.map((box) => (
							<tr
								key={box.expansion}
								className={
									box.expansion === selected ? "bg-aether-500/10" : undefined
								}
							>
								<th
									scope="row"
									className="px-1 py-0.5 text-left font-normal sm:px-2"
								>
									<button
										type="button"
										onClick={() => onSelect(box.expansion)}
										aria-current={box.expansion === selected || undefined}
										className={`text-left underline-offset-2 hover:underline ${
											box.expansion === selected
												? "text-aether-200"
												: "text-bone-100"
										} ${isStandalone(box.expansion) ? "font-bold" : ""}`}
									>
										{isStandalone(box.expansion) && (
											<span aria-hidden="true" className="text-aether-400">
												◆{" "}
											</span>
										)}
										{box.expansion}
									</button>
								</th>
								<Count value={box.mages.length} />
								<Count value={box.nemeses.length} />
								<FriendFoeCount
									friends={box.friends.length}
									foes={box.foes.length}
								/>
								<Count
									value={box.cardCount - box.promoCount}
									extra={box.promoCount}
								/>
							</tr>
						))}
					</tbody>
				))}
			</table>
		</div>
	);
};
