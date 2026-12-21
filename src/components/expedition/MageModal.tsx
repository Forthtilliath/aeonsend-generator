import { Fragment } from "react";
import { getMageBoard, getMageTile } from "../../data/artwork";
import { PHASE_LABELS } from "../../data/phases";
import type { Mage } from "../../types";
import { getContentSource } from "../../utils/contentSource";
import { Modal } from "../ui/Modal";
import { OriginLine } from "../ui/OriginLine";
import { BreachTiles } from "./BreachTiles";
import { MageBoard } from "./MageBoard";
import { MageCardsSection } from "./MageCardsSection";

interface MageModalProps {
	mage: Mage | null;
	onClose: () => void;
}

const MAX_COMPLEXITY = 10;

/** « … OU … » : le OU passe sur sa propre ligne, comme sur le plateau. */
const ABILITY_OR = /\s+OU\s+/;

/** Fiche d'un mage : plateau (si scanné), brèches, pouvoir et complexité. */
export const MageModal = ({ mage, onClose }: MageModalProps) => {
	if (!mage) return null;
	const board = getMageBoard(mage.name);

	return (
		<Modal isOpen={!!mage} onClose={onClose} widthClassName="max-w-lg">
			{(titleId) => (
				<div className="rune-panel">
					<div className="max-h-[85dvh] overflow-y-auto rune-scroll p-5 md:p-6 space-y-5">
						{/* Comme en jeu : les brèches se posent au-dessus du plateau. */}
						<section>
							<h4 className="rune-title text-sm mb-3">Brèches</h4>
							<BreachTiles key={mage.id} mage={mage} />
						</section>

						{board && (
							<MageBoard
								key={`board-${mage.id}`}
								board={board}
								mageName={mage.name}
								tile={getMageTile(mage.name)}
							/>
						)}

						<header className="text-center">
							<h3
								id={titleId}
								className="font-display text-3xl text-bone-50 tracking-wide"
							>
								{mage.name}
							</h3>
							<p className="font-lore italic text-aether-300">{mage.title}</p>
							<p className="mt-2 text-xs uppercase tracking-[0.2em] text-bone-500">
								{mage.expansion}
							</p>
							<OriginLine
								className="mt-2"
								source={getContentSource(mage.expansion)}
								nameEn={mage.nameEn}
							/>
						</header>

						<section className="rune-panel rune-panel--sunken p-4 text-center">
							<h4 className="font-display text-xl text-aether-200">
								{mage.abilityTitle}
							</h4>
							<p className="text-xs italic text-bone-400 mb-3">
								{PHASE_LABELS[mage.abilityPhase]}
							</p>
							<div className="font-lore text-bone-100 leading-relaxed mb-4">
								{mage.abilityDescription.split(ABILITY_OR).map((part, idx) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: parties fixes d'un texte
									<Fragment key={idx}>
										{idx > 0 && (
											<p className="my-1 font-display font-bold tracking-wide text-bone-50">
												OU
											</p>
										)}
										<p className="whitespace-pre-line">{part}</p>
									</Fragment>
								))}
							</div>
							<div
								className="flex items-center justify-center gap-2 text-sm text-aether-300"
								role="img"
								aria-label={`${mage.abilityCharge} charges pour activer le pouvoir`}
							>
								{Array.from({ length: mage.abilityCharge }, (_, i) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: pastilles identiques
									<span key={i} className="charge-pip" />
								))}
								<span className="ml-1">{mage.abilityCharge} charges</span>
							</div>
						</section>

						<MageCardsSection key={`cards-${mage.id}`} mage={mage} />

						{mage.complexity !== undefined && (
							<section>
								<div className="flex justify-between text-sm mb-1">
									<span className="text-bone-400">Complexité</span>
									<span className="text-bone-100 font-semibold">
										{mage.complexity} / {MAX_COMPLEXITY}
									</span>
								</div>
								<div className="h-1.5 rounded-full bg-abyss-700 overflow-hidden">
									<div
										className="h-full rounded-full bg-linear-to-r from-aether-500 to-ember-500"
										style={{
											width: `${(mage.complexity / MAX_COMPLEXITY) * 100}%`,
										}}
									/>
								</div>
							</section>
						)}
					</div>
				</div>
			)}
		</Modal>
	);
};
