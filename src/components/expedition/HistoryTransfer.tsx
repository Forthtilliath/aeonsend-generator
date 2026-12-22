import { downloadTextBlob } from "@forthtilliath/ts-kit";
import { Download, Upload } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import type { HistoryEntry, StoredHistory } from "../../schemas/history";
import { plural } from "../../utils/helpers";
import {
	buildHistoryFile,
	historyFileName,
	readHistoryFile,
} from "../../utils/historyFile";
import { Button } from "../ui/Button";

interface HistoryTransferProps {
	history: StoredHistory;
	onImport: (entries: HistoryEntry[]) => { added: number; updated: number };
}

type Message = { tone: "ok" | "error"; text: string };

const importSummary = (added: number, updated: number): string => {
	if (added === 0 && updated === 0) {
		return "Aucune nouvelle expédition dans ce fichier.";
	}
	const parts = [
		...(added
			? [`${added} ${plural(added, "expédition")} ${plural(added, "ajoutée")}`]
			: []),
		...(updated ? [`${updated} ${plural(updated, "mise")} à jour`] : []),
	];
	return `Import réussi : ${parts.join(", ")}.`;
};

/** Export et import de l'historique en JSON (fichier vérifié avant tout ajout). */
export const HistoryTransfer = ({
	history,
	onImport,
}: HistoryTransferProps) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [message, setMessage] = useState<Message | null>(null);

	const exportFile = (): void => {
		const now = new Date();
		downloadTextBlob(
			historyFileName(now),
			buildHistoryFile(history, now),
			"application/json",
		);
	};

	const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		const file = input.files?.[0];
		// Le même fichier pourra être choisi de nouveau.
		input.value = "";
		if (!file) return;
		const result = await readHistoryFile(file);
		if (!result.ok) {
			setMessage({ tone: "error", text: result.error });
			return;
		}
		const { added, updated } = onImport(result.entries);
		setMessage({ tone: "ok", text: importSummary(added, updated) });
	};

	return (
		<div className="mb-4">
			<div className="flex flex-wrap gap-2">
				<Button
					variant="secondary"
					size="sm"
					className="flex-1"
					onClick={exportFile}
					disabled={history.entries.length === 0}
				>
					<Download className="h-4 w-4" aria-hidden="true" />
					Exporter
				</Button>
				<Button
					variant="secondary"
					size="sm"
					className="flex-1"
					onClick={() => inputRef.current?.click()}
				>
					<Upload className="h-4 w-4" aria-hidden="true" />
					Importer
				</Button>
				<input
					ref={inputRef}
					type="file"
					accept="application/json,.json"
					className="hidden"
					aria-label="Fichier d'historique à importer"
					onChange={importFile}
				/>
			</div>
			{message && (
				<p
					role={message.tone === "error" ? "alert" : "status"}
					className={`mt-2 text-sm ${
						message.tone === "error" ? "text-ember-300" : "text-aether-200"
					}`}
				>
					{message.text}
				</p>
			)}
		</div>
	);
};
