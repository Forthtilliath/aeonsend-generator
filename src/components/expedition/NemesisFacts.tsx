import type { ReactNode } from "react";
import type { Nemesis } from "../../types";
import { getContentSource } from "../../utils/contentSource";
import { formatNemesisLife } from "../../utils/helpers";
import { SourceBadge } from "../ui/SourceBadge";
import { WikiLink } from "../ui/WikiLink";

const Badge = ({ children }: { children: ReactNode }) => (
	<span className="px-2 py-0.5 rounded-[3px] border border-ember-600/50 bg-ember-950/70 text-ember-200">
		{children}
	</span>
);

/**
 * Caractéristiques d'une Némésis en pastilles (difficulté, vie, boîte), son
 * origine et son lien vers le wiki. À poser dans une rangée `flex-wrap` :
 * l'en-tête d'un affrontement comme sa fiche.
 */
export const NemesisFacts = ({ nemesis }: { nemesis: Nemesis }) => (
	<>
		<Badge>Difficulté : {nemesis.difficulty}</Badge>
		<Badge>Vie : {formatNemesisLife(nemesis)}</Badge>
		<Badge>{nemesis.expansion}</Badge>
		<SourceBadge source={getContentSource(nemesis.expansion)} />
		<WikiLink nameEn={nemesis.nameEn} />
	</>
);
