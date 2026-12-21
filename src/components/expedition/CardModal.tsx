import type { SupplyCard } from "../../types";
import { getContentSource } from "../../utils/contentSource";
import { Modal } from "../ui/Modal";
import { OriginLine } from "../ui/OriginLine";
import { GameCardFace } from "./GameCardFace";

interface CardModalProps {
	card: SupplyCard | null;
	onClose: () => void;
}

/** Carte agrandie, avec sa boîte (absente de la face) et sa page du wiki. */
export const CardModal = ({ card, onClose }: CardModalProps) => {
	if (!card) return null;

	return (
		<Modal isOpen={!!card} onClose={onClose}>
			{(titleId) => (
				<>
					<div
						data-type={card.type}
						className="game-card game-card--large shadow-[0_0_60px_-20px_var(--type)]"
					>
						<GameCardFace card={card} titleId={titleId} detailed />
					</div>
					<OriginLine
						className="mt-3 text-sm text-bone-300"
						lead={card.expansion}
						source={getContentSource(card.expansion)}
						nameEn={card.nameEn}
					/>
				</>
			)}
		</Modal>
	);
};
