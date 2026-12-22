import { createPortal } from "react-dom";
import { getNemesisArt } from "../../data/artwork";
import { fifthBattleNemeses } from "../../data/catalog";
import type { Nemesis } from "../../types";
import { NemesisFacts } from "../expedition/NemesisFacts";
import { Modal } from "../ui/Modal";

interface NemesisModalProps {
	nemesis: Nemesis | null;
	onClose: () => void;
}

const FIFTH_BATTLE_IDS = new Set(fifthBattleNemeses.map((n) => n.id));

/**
 * Fiche d'une Némésis, hors tirage : illustration, caractéristiques et
 * histoire, comme en tête d'un affrontement. Rendue dans `body` : ouverte
 * depuis un `.rune-panel` (contexte d'empilement isolé), elle passerait sinon
 * sous le reste de la page.
 */
export const NemesisModal = ({ nemesis, onClose }: NemesisModalProps) => {
	if (!nemesis) return null;
	const art = getNemesisArt(nemesis.id);

	return createPortal(
		<Modal isOpen onClose={onClose} widthClassName="max-w-lg">
			{(titleId) => (
				<div className="rune-panel rune-panel--ember overflow-hidden">
					<div className="max-h-[85dvh] overflow-y-auto rune-scroll">
						{art && (
							<img
								src={art}
								alt=""
								className="nemesis-sheet-art"
								decoding="async"
							/>
						)}
						<div
							className={`nemesis-header relative space-y-3 p-5 text-center md:p-6 ${
								art ? "-mt-28" : ""
							}`}
						>
							<header>
								<p className="text-xs uppercase tracking-[0.2em] text-ember-300">
									Némésis · palier {nemesis.tier}
								</p>
								<h3
									id={titleId}
									className="font-display text-3xl text-ember-200 tracking-wide"
								>
									{nemesis.name}
								</h3>
								<p className="text-sm text-bone-300">{nemesis.description}</p>
							</header>
							<div className="flex flex-wrap items-center justify-center gap-2 text-sm">
								<NemesisFacts nemesis={nemesis} />
							</div>
							{FIFTH_BATTLE_IDS.has(nemesis.id) && (
								<p className="text-sm text-ember-200">
									Peut aussi être tirée comme boss du 5e affrontement (campagne
									de 5, vague 9).
								</p>
							)}
							<p className="font-lore text-sm italic text-bone-300">
								{nemesis.lore}
							</p>
						</div>
					</div>
				</div>
			)}
		</Modal>,
		document.body,
	);
};
