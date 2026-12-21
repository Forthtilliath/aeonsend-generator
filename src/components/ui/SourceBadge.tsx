import { type ContentSource, getSourceLabel } from "../../utils/contentSource";

const TONE: Record<Exclude<ContentSource, "official">, string> = {
	house: "border-aether-700/70 bg-aether-900/60 text-aether-200",
	creation: "border-gem-400/60 bg-gem-900/60 text-gem-300",
};

/** Pastille « traduction maison » ou « création » ; rien pour un texte officiel. */
export const SourceBadge = ({ source }: { source: ContentSource }) => {
	const label = getSourceLabel(source);
	if (source === "official" || !label) return null;
	return (
		<span
			className={`inline-block px-2 py-0.5 rounded-[3px] border text-xs ${TONE[source]}`}
		>
			{label}
		</span>
	);
};
