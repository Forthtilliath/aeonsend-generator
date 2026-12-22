import { useCopyToClipboard } from "@forthtilliath/react-kit/useCopyToClipboard";
import { downloadTextBlob } from "@forthtilliath/ts-kit";
import { FileText, Link2, Printer } from "lucide-react";
import { useState } from "react";
import type { Expedition } from "../../types";
import { buildExpeditionText, expeditionFileName } from "../../utils/exportTxt";
import { buildShareUrl } from "../../utils/shareLink";
import { Button } from "../ui/Button";

interface ExpeditionExportsProps {
	expedition: Expedition;
}

/** Page courante sans ancre : base du lien de partage. */
const pageUrl = (): string =>
	window.location.origin + window.location.pathname + window.location.search;

/**
 * Sorties de l'expédition : fichier texte, lien de partage (menu du système,
 * sinon copié) et impression. Les deux premiers suivent le pas à pas : seule
 * la partie révélée est écrite ; le lien, lui, transmet la campagne entière,
 * que le destinataire découvre à son tour victoire après victoire.
 */
export const ExpeditionExports = ({ expedition }: ExpeditionExportsProps) => {
	const [copied, copy] = useCopyToClipboard();
	const [error, setError] = useState<string | null>(null);

	const shareLink = async (): Promise<void> => {
		setError(null);
		const url = buildShareUrl(expedition, pageUrl());
		if (typeof navigator.share === "function") {
			try {
				await navigator.share({ title: "Expédition Aeon's End", url });
				return;
			} catch (cause) {
				if (cause instanceof DOMException && cause.name === "AbortError") {
					return;
				}
			}
		}
		if (!(await copy(url))) {
			setError("Impossible de copier le lien sur cet appareil.");
		}
	};

	return (
		<div className="print:hidden">
			<div className="grid gap-2 sm:grid-cols-3">
				<Button
					onClick={() =>
						downloadTextBlob(
							expeditionFileName(expedition),
							buildExpeditionText(expedition),
						)
					}
					variant="secondary"
				>
					<FileText className="h-5 w-5" aria-hidden="true" />
					Télécharger en TXT
				</Button>
				<Button onClick={shareLink} variant="secondary">
					<Link2 className="h-5 w-5" aria-hidden="true" />
					Partager le lien
				</Button>
				<Button onClick={() => window.print()} variant="secondary">
					<Printer className="h-5 w-5" aria-hidden="true" />
					Imprimer
				</Button>
			</div>
			<p
				role="status"
				className={`mt-2 text-center text-sm ${error ? "text-ember-300" : "text-aether-200"}`}
			>
				{error ?? (copied ? "Lien copié : collez-le pour le partager." : "")}
			</p>
		</div>
	);
};
