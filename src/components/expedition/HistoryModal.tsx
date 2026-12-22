import { X } from "lucide-react";
import type { useExpeditionHistory } from "../../hooks/useExpeditionHistory";
import { HISTORY_LIMIT } from "../../schemas/history";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Modal } from "../ui/Modal";
import { HistoryEntryItem } from "./HistoryEntryItem";
import { HistoryTransfer } from "./HistoryTransfer";

interface HistoryModalProps {
	onClose: () => void;
	history: ReturnType<typeof useExpeditionHistory>;
	/** Une expédition vient d'être affichée (reprise ou rejouée). */
	onShown: () => void;
}

/** Expéditions passées : reprendre, rejouer, supprimer, exporter, importer. */
export const HistoryModal = ({
	onClose,
	history,
	onShown,
}: HistoryModalProps) => (
	<Modal
		isOpen
		onClose={onClose}
		showCloseButton={false}
		widthClassName="max-w-2xl"
	>
		{(titleId) => (
			<Card className="flex max-h-[calc(100dvh-2rem)] flex-col">
				<div className="relative mb-2">
					<h2
						id={titleId}
						className="font-display text-2xl text-bone-50 text-center"
					>
						Historique
					</h2>
					<button
						type="button"
						onClick={onClose}
						className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-bone-300 transition-colors hover:text-aether-300"
						aria-label="Fermer"
					>
						<X className="h-6 w-6" />
					</button>
				</div>
				<p className="mb-4 text-center text-xs italic text-bone-400">
					Chaque tirage est gardé sur cet appareil, avec ses relances et l'issue
					de ses affrontements ({HISTORY_LIMIT} expéditions au plus). La
					sauvegarde y joint vos réglages, pour tout retrouver sur un autre
					appareil.
				</p>

				<HistoryTransfer
					history={history.history}
					onImport={history.importEntries}
				/>

				<div className="rune-scroll -mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
					{history.entries.length === 0 ? (
						<p className="py-6 text-center text-bone-400">
							Aucune expédition pour l'instant : générez-en une.
						</p>
					) : (
						<ul className="space-y-3" aria-label="Expéditions passées">
							{history.entries.map((entry) => {
								const { id } = entry.expedition;
								return (
									<HistoryEntryItem
										key={id}
										entry={entry}
										isCurrent={id === history.currentId}
										onResume={() => {
											history.resume(id);
											onShown();
										}}
										onReplay={() => {
											history.replay(id);
											onShown();
										}}
										onRemove={() => history.remove(id)}
									/>
								);
							})}
						</ul>
					)}
				</div>

				<Button variant="secondary" className="w-full mt-4" onClick={onClose}>
					Fermer
				</Button>
			</Card>
		)}
	</Modal>
);
