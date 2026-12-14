import { useState } from "react";
import {
	getMageBreaches,
	getMageExtraBreaches,
	type PlacedBreach,
} from "../../data/breachTiles";
import type { Mage } from "../../types";
import { BreachFaceImage, BreachZoom, describeBreach } from "./BreachZoom";

interface TileButtonProps {
	placed: PlacedBreach;
	selected: boolean;
	onSelect: () => void;
}

const TileButton = ({ placed, selected, onSelect }: TileButtonProps) => (
	<button
		type="button"
		onClick={onSelect}
		aria-pressed={selected}
		aria-label={`${describeBreach(placed, placed.face)} : agrandir`}
		title={placed.tile.name}
		className={`block aspect-square w-full cursor-pointer rounded-[10%] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aether-300 ${selected ? "ring-2 ring-aether-300" : ""}`}
	>
		<BreachFaceImage placed={placed} face={placed.face} />
	</button>
);

/**
 * Tuiles de brèches du mage dans leur état de départ. Un appui en agrandit une
 * pour lire son texte et la retourner.
 */
export const BreachTiles = ({ mage }: { mage: Mage }) => {
	const slots = getMageBreaches(mage);
	const extras = getMageExtraBreaches(mage);
	// Index de la tuile agrandie : 0 à 3 pour les emplacements, puis les extras.
	const [selected, setSelected] = useState<number | null>(null);
	const zoomed =
		selected === null ? null : ([...slots, ...extras][selected] ?? null);
	const toggle = (key: number) =>
		setSelected((current) => (current === key ? null : key));

	return (
		<div className="space-y-3">
			<div className="grid grid-cols-4 gap-2">
				{slots.map((placed, idx) =>
					placed ? (
						<TileButton
							// biome-ignore lint/suspicious/noArrayIndexKey: 4 emplacements fixes
							key={idx}
							placed={placed}
							selected={selected === idx}
							onSelect={() => toggle(idx)}
						/>
					) : (
						<span
							// biome-ignore lint/suspicious/noArrayIndexKey: 4 emplacements fixes
							key={idx}
							className="block aspect-square rounded-[10%] border border-dashed border-abyss-500"
							title="Pas de brèche"
						/>
					),
				)}
			</div>
			{extras.length > 0 && (
				<div>
					<p className="mb-2 text-center text-xs italic text-bone-400">
						Tuiles en plus
					</p>
					<div className="grid grid-cols-4 gap-2">
						{extras.map((placed, idx) => {
							const key = slots.length + idx;
							return (
								<TileButton
									key={placed.id}
									placed={placed}
									selected={selected === key}
									onSelect={() => toggle(key)}
								/>
							);
						})}
					</div>
				</div>
			)}
			{zoomed && (
				<BreachZoom
					key={selected}
					placed={zoomed}
					onClose={() => setSelected(null)}
				/>
			)}
			{!zoomed && (
				<p className="text-center text-xs italic text-bone-400">
					Touchez une brèche pour l'agrandir.
				</p>
			)}
		</div>
	);
};
