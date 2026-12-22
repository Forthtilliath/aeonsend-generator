import { useState } from "react";
import type { FriendFoe } from "../../types";
import { getFriendFoeGaps } from "../../utils/boxContents";
import { Gaps } from "./BoxGaps";
import { FriendFoeModal } from "./FriendFoeModal";
import {
	friendFoeFullName,
	friendFoeTags,
	KIND_LABEL,
} from "./friendFoeLabels";

interface FriendFoeButtonProps {
	friendFoe: FriendFoe;
	onClick: () => void;
	/** Données encore à saisir : utile dans la page des boîtes, pas au tirage. */
	showGaps?: boolean;
}

/** Ami ou ennemi résumé (nom, capacité) ; un appui ouvre sa fiche. */
const FriendFoeButton = ({
	friendFoe,
	onClick,
	showGaps = false,
}: FriendFoeButtonProps) => {
	const tags = friendFoeTags(friendFoe);
	const friend = friendFoe.kind === "friend";
	return (
		<button
			type="button"
			onClick={onClick}
			className={`w-full min-w-0 text-left rounded-[3px] border bg-abyss-850/60 px-3 py-2 transition-colors ${
				friend
					? "border-aether-700/70 hover:border-aether-500"
					: "border-ember-800/70 hover:border-ember-500"
			}`}
		>
			<span className="flex items-baseline justify-between gap-2">
				{/* Une seule ligne : le nom complet est dans la fiche. */}
				<span className="min-w-0 truncate font-semibold text-bone-50">
					{friendFoeFullName(friendFoe)}
				</span>
				<span
					className={`shrink-0 text-xs ${
						friend ? "text-aether-300" : "text-ember-300"
					}`}
				>
					{KIND_LABEL[friendFoe.kind]}
				</span>
			</span>
			<span className="block text-xs italic text-bone-300">
				{friendFoe.abilityTitle} · {friendFoe.abilityCharge} charges
				{tags && ` · ${tags}`}
			</span>
			{showGaps && <Gaps gaps={getFriendFoeGaps(friendFoe)} />}
		</button>
	);
};

interface FriendFoeListProps {
	items: FriendFoe[];
	showGaps?: boolean;
	/** Classes de chaque élément (animation d'entrée au tirage). */
	itemClassName?: string;
}

const COLUMN_LABEL = { friend: "Amis", foe: "Ennemis" } as const;

/**
 * Amis dans une colonne, ennemis dans l'autre (empilés sur mobile, amis
 * d'abord) ; un appui ouvre la fiche, comme pour un mage.
 */
export const FriendFoeList = ({
	items,
	showGaps = false,
	itemClassName = "",
}: FriendFoeListProps) => {
	const [selected, setSelected] = useState<FriendFoe | null>(null);
	const columns = (["friend", "foe"] as const)
		.map((kind) => ({
			kind,
			list: items.filter((item) => item.kind === kind),
		}))
		.filter(({ list }) => list.length > 0);
	return (
		<>
			<div className="grid gap-2 sm:grid-cols-2 items-start">
				{columns.map(({ kind, list }) => (
					<ul
						key={kind}
						aria-label={COLUMN_LABEL[kind]}
						className="grid grid-cols-1 gap-2"
					>
						{list.map((friendFoe) => (
							<li
								key={friendFoe.id}
								className={`flex min-w-0 items-stretch gap-1 ${itemClassName}`}
							>
								<FriendFoeButton
									friendFoe={friendFoe}
									onClick={() => setSelected(friendFoe)}
									showGaps={showGaps}
								/>
							</li>
						))}
					</ul>
				))}
			</div>
			<FriendFoeModal friendFoe={selected} onClose={() => setSelected(null)} />
		</>
	);
};
