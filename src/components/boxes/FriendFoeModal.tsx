import { createPortal } from "react-dom";
import type { FriendFoe } from "../../types";
import { Modal } from "../ui/Modal";
import { FriendFoeBoard, FriendFoeCardRow } from "./FriendFoeCards";
import {
	friendFoeFullName,
	friendFoeTags,
	KIND_LABEL,
} from "./friendFoeLabels";

interface FriendFoeModalProps {
	friendFoe: FriendFoe | null;
	onClose: () => void;
}

/**
 * Fiche d'un ami ou d'un ennemi, comme celle d'un mage : le plateau, puis ses
 * cartes posées comme sur la table. Rendue dans `body` : ouverte depuis un
 * `.rune-panel` (contexte d'empilement isolé), elle passerait sinon sous le
 * reste de la page.
 */
export const FriendFoeModal = ({ friendFoe, onClose }: FriendFoeModalProps) => {
	if (!friendFoe) return null;
	const tags = friendFoeTags(friendFoe);

	return createPortal(
		<Modal isOpen onClose={onClose} widthClassName="max-w-lg">
			{(titleId) => (
				<div
					data-kind={friendFoe.kind}
					className={`friend-foe rune-panel ${
						friendFoe.kind === "foe" ? "rune-panel--ember" : ""
					}`}
				>
					<div className="max-h-[85dvh] overflow-y-auto rune-scroll p-5 md:p-6 space-y-4">
						<header className="text-center">
							<p
								className={`text-xs uppercase tracking-[0.2em] ${
									friendFoe.kind === "friend"
										? "text-aether-300"
										: "text-ember-300"
								}`}
							>
								{KIND_LABEL[friendFoe.kind]}
							</p>
							<h3
								id={titleId}
								className="font-display text-3xl text-bone-50 tracking-wide"
							>
								{friendFoeFullName(friendFoe)}
							</h3>
							{friendFoe.nameEn && (
								<p className="font-lore italic text-bone-400" lang="en">
									{friendFoe.nameEn}
								</p>
							)}
							{tags && (
								<p className="mt-1 text-xs uppercase tracking-[0.2em] text-bone-500">
									{tags}
								</p>
							)}
						</header>
						<FriendFoeBoard friendFoe={friendFoe} />
						<FriendFoeCardRow
							title="Paquet"
							cards={friendFoe.deck}
							plate="Attaque"
						/>
						{friendFoe.extraCards && (
							<FriendFoeCardRow
								title="Cartes mises de côté"
								cards={friendFoe.extraCards}
							/>
						)}
					</div>
				</div>
			)}
		</Modal>,
		document.body,
	);
};
