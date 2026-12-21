import { ExternalLink } from "lucide-react";
import { wikiUrl } from "../../utils/wiki";

/** Lien vers la page de l'élément sur le wiki anglais (rien sans nom anglais). */
export const WikiLink = ({ nameEn }: { nameEn?: string }) =>
	nameEn ? (
		<a
			href={wikiUrl(nameEn)}
			target="_blank"
			rel="noopener noreferrer"
			className="inline-flex items-center gap-1 text-xs text-aether-300 underline decoration-aether-700 underline-offset-2 hover:text-aether-200"
		>
			{nameEn} sur le wiki
			<ExternalLink className="w-3 h-3" aria-hidden="true" />
			<span className="sr-only">(nouvel onglet)</span>
		</a>
	) : null;
