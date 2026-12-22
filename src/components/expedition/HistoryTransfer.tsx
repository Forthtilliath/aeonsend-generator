import { downloadTextBlob } from "@forthtilliath/ts-kit";
import { Download, Share2, Upload } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import type { HistoryEntry, StoredHistory } from "../../schemas/history";
import type { Preferences } from "../../schemas/preferences";
import { plural } from "../../utils/helpers";
import {
	buildHistoryFile,
	historyFileName,
	readHistoryFile,
} from "../../utils/historyFile";
import {
	applyPreferences,
	hasPreferences,
	readPreferences,
} from "../../utils/preferences";
import { shareableFile, shareFile } from "../../utils/shareFile";
import { Button } from "../ui/Button";
import { PreferencesImportConfirm } from "./PreferencesImportConfirm";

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

/**
 * Sauvegarde en JSON : historique et réglages, à télécharger ou à partager
 * vers un autre appareil. Le fichier importé est vérifié avant tout ajout.
 */
export const HistoryTransfer = ({
	history,
	onImport,
}: HistoryTransferProps) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [message, setMessage] = useState<Message | null>(null);
	// Le navigateur sait-il partager un fichier (Android, Windows…) ?
	const [canShare] = useState(() => shareableFile("test.json", "{}") !== null);
	const [pendingPreferences, setPendingPreferences] =
		useState<Preferences | null>(null);

	const buildFile = (): { name: string; text: string } => {
		const now = new Date();
		return {
			name: historyFileName(now),
			text: buildHistoryFile(history, readPreferences(), now),
		};
	};

	const exportFile = (): void => {
		const { name, text } = buildFile();
		downloadTextBlob(name, text, "application/json");
	};

	const share = async (): Promise<void> => {
		const { name, text } = buildFile();
		const file = shareableFile(name, text);
		const outcome = file
			? await shareFile(file, "Sauvegarde Aeon's End")
			: "failed";
		if (outcome === "failed") {
			setMessage({
				tone: "error",
				text: "Partage impossible : utilisez « Exporter ».",
			});
		}
	};

	const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		const file = input.files?.[0];
		// Le même fichier pourra être choisi de nouveau.
		input.value = "";
		if (!file) return;
		setPendingPreferences(null);
		const result = await readHistoryFile(file);
		if (!result.ok) {
			setMessage({ tone: "error", text: result.error });
			return;
		}
		const { added, updated } = onImport(result.entries);
		setMessage({ tone: "ok", text: importSummary(added, updated) });
		if (result.preferences && hasPreferences(result.preferences)) {
			setPendingPreferences(result.preferences);
		}
	};

	const answerPreferences = (apply: boolean): void => {
		if (!pendingPreferences) return;
		setPendingPreferences(null);
		if (!apply) return;
		setMessage(
			applyPreferences(pendingPreferences)
				? { tone: "ok", text: "Réglages du fichier appliqués." }
				: {
						tone: "error",
						text: "L'appareil a refusé l'enregistrement : vos réglages n'ont pas changé.",
					},
		);
	};

	return (
		<div className="mb-4">
			<div className="flex flex-wrap gap-2">
				<Button
					variant="secondary"
					size="sm"
					className="flex-1"
					onClick={exportFile}
				>
					<Download className="h-4 w-4" aria-hidden="true" />
					Exporter
				</Button>
				{canShare && (
					<Button
						variant="secondary"
						size="sm"
						className="flex-1"
						onClick={share}
					>
						<Share2 className="h-4 w-4" aria-hidden="true" />
						Partager
					</Button>
				)}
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
					accept="application/json,.json,text/plain,.txt"
					className="hidden"
					aria-label="Fichier de sauvegarde à importer"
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
			{pendingPreferences && (
				<PreferencesImportConfirm
					onApply={() => answerPreferences(true)}
					onKeep={() => answerPreferences(false)}
				/>
			)}
		</div>
	);
};
