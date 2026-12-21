/** Données encore absentes, pour repérer ce qu'il reste à saisir. */
export const Gaps = ({ gaps }: { gaps: string[] }) =>
	gaps.length > 0 ? (
		<span className="block text-xs text-ember-300">
			Manque : {gaps.join(", ")}
		</span>
	) : null;
