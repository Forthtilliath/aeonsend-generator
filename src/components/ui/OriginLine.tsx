import type { ContentSource } from "../../utils/contentSource";
import { SourceBadge } from "./SourceBadge";
import { WikiLink } from "./WikiLink";

interface OriginLineProps {
	source: ContentSource;
	nameEn?: string;
	/** Texte en tête de ligne (la boîte, sous une carte agrandie). */
	lead?: string;
	className?: string;
}

/**
 * Origine d'un élément : pastille « traduction maison » ou « création », et
 * lien vers sa page du wiki. Rien quand il n'y a rien à montrer.
 */
export const OriginLine = ({
	source,
	nameEn,
	lead,
	className = "",
}: OriginLineProps) =>
	lead || nameEn || source !== "official" ? (
		<p
			className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 ${className}`}
		>
			{lead && <span>{lead}</span>}
			<SourceBadge source={source} />
			<WikiLink nameEn={nameEn} />
		</p>
	) : null;
