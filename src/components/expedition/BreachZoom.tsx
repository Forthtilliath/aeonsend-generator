import { X } from "lucide-react";
import { useState } from "react";
import { getBreachFace } from "../../data/artwork";
import type { BreachFace, PlacedBreach } from "../../data/breachTiles";
import { useEscapeLayer } from "../../hooks/useEscapeLayer";

const FACE_LABELS: Record<BreachFace, string> = {
	open: "ouverte",
	closed: "fermée",
};

export const describeBreach = (placed: PlacedBreach, face: BreachFace) =>
	`${placed.tile.name} ${FACE_LABELS[face]}`;

interface BreachFaceImageProps {
	placed: PlacedBreach;
	face: BreachFace;
	/** Ignore la rotation du plateau (vue agrandie, texte lisible). */
	upright?: boolean;
	className?: string;
}

/** Image d'une face, tournée comme sur le plateau quand elle est fermée. */
export const BreachFaceImage = ({
	placed,
	face,
	upright = false,
	className = "",
}: BreachFaceImageProps) => {
	const src = getBreachFace(placed.id, face);
	// Face sans image : cadre vide plutôt qu'une image cassée.
	if (!src) {
		return (
			<span
				className={`block size-full rounded-[10%] border border-dashed border-abyss-500 ${className}`}
			/>
		);
	}
	return (
		<img
			src={src}
			alt=""
			width={512}
			height={512}
			decoding="async"
			className={`block size-full rounded-[10%] ${className}`}
			style={
				!upright && face === "closed" && placed.rotation
					? { transform: `rotate(${placed.rotation}deg)` }
					: undefined
			}
		/>
	);
};

interface BreachZoomProps {
	placed: PlacedBreach;
	onClose: () => void;
}

/** Tuile agrandie : texte lisible, et retournement si elle a deux faces. */
export const BreachZoom = ({ placed, onClose }: BreachZoomProps) => {
	const [flipped, setFlipped] = useState(false);
	useEscapeLayer(onClose);
	const startFace = placed.face;
	const otherFace: BreachFace = startFace === "open" ? "closed" : "open";
	const twoSided = Boolean(placed.tile.closed);
	const shown = flipped ? otherFace : startFace;

	return (
		<figure className="rune-panel rune-panel--sunken relative space-y-3 p-4">
			<button
				type="button"
				onClick={onClose}
				aria-label="Fermer la brèche agrandie"
				className="absolute right-2 top-2 rounded-full p-1 text-bone-400 hover:text-bone-100 focus-visible:outline-2 focus-visible:outline-aether-300"
			>
				<X className="size-4" />
			</button>
			<div className="mx-auto aspect-square w-full max-w-72 perspective-[1200px]">
				<div
					role="img"
					aria-label={describeBreach(placed, shown)}
					className={`relative size-full transform-3d transition-transform duration-700 ease-in-out motion-reduce:transition-none ${flipped ? "rotate-y-180" : ""}`}
				>
					<span className="absolute inset-0 backface-hidden">
						<BreachFaceImage placed={placed} face={startFace} upright />
					</span>
					{twoSided && (
						<span className="absolute inset-0 rotate-y-180 backface-hidden">
							<BreachFaceImage placed={placed} face={otherFace} upright />
						</span>
					)}
				</div>
			</div>
			<figcaption className="text-center">
				<p className="font-display text-lg text-aether-200">
					{describeBreach(placed, shown)}
				</p>
				{placed.tile.effect && (
					<p className="font-lore text-sm text-bone-100">
						{placed.tile.effect}
					</p>
				)}
			</figcaption>
			{twoSided && (
				<button
					type="button"
					onClick={() => setFlipped((value) => !value)}
					className="mx-auto block rounded-full border border-aether-500 px-4 py-1.5 text-sm text-aether-200 hover:bg-aether-500/15 focus-visible:outline-2 focus-visible:outline-aether-300"
				>
					Retourner la tuile
				</button>
			)}
		</figure>
	);
};
