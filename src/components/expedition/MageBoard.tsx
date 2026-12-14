import { useState } from "react";
import type { MageTile } from "../../data/artwork";

interface MageBoardProps {
	board: string;
	mageName: string;
	tile?: MageTile;
}

/** Face d'une tuile : cachée quand elle est tournée vers l'arrière. */
const TileFaceImage = ({ src, back }: { src: string; back?: boolean }) => (
	<img
		src={src}
		alt=""
		decoding="async"
		className={`absolute inset-0 size-full rounded-[6px] backface-hidden ${back ? "rotate-y-180" : ""}`}
	/>
);

/**
 * Plateau scanné d'un mage. S'il porte une tuile recto verso, elle se retourne
 * d'un clic pour montrer ses deux faces.
 */
export const MageBoard = ({ board, mageName, tile }: MageBoardProps) => {
	const [flipped, setFlipped] = useState(false);
	const shown = tile && (flipped ? tile.back : tile.front);

	return (
		<figure className="space-y-2">
			<div className="relative">
				<img
					src={board}
					alt={`Plateau de ${mageName}`}
					// Taille des scans recadrés : réserve la place avant le chargement.
					width={960}
					height={712}
					decoding="async"
					className="w-full h-auto rounded-[4px]"
				/>
				{tile && shown && (
					<button
						type="button"
						onClick={() => setFlipped((value) => !value)}
						aria-pressed={flipped}
						aria-label={`${shown.label} : retourner la ${tile.name}`}
						className="absolute perspective-[1200px] cursor-pointer rounded-[6px] bg-abyss-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aether-300"
						style={{
							left: `${tile.area.left}%`,
							top: `${tile.area.top}%`,
							width: `${tile.area.width}%`,
							height: `${tile.area.height}%`,
						}}
					>
						<span
							className={`relative block size-full transform-3d transition-transform duration-700 ease-in-out motion-reduce:transition-none ${flipped ? "rotate-y-180" : ""}`}
						>
							<TileFaceImage src={tile.front.image} />
							<TileFaceImage src={tile.back.image} back />
						</span>
					</button>
				)}
			</div>
			{tile && (
				<figcaption className="text-center text-xs italic text-bone-400">
					Touchez la {tile.name} pour la retourner ({tile.front.label} /{" "}
					{tile.back.label}).
				</figcaption>
			)}
		</figure>
	);
};
