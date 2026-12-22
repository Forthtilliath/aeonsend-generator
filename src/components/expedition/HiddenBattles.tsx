import { Eye, Lock } from "lucide-react";
import type { Battle } from "../../types";
import { plural } from "../../utils/helpers";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

interface HiddenBattlesProps {
	/** Affrontements encore cachés, dans l'ordre. */
	hidden: Battle[];
	onReveal: () => void;
}

/** Campagne pas à pas : la suite reste cachée jusqu'à la victoire en cours. */
export const HiddenBattles = ({ hidden, onReveal }: HiddenBattlesProps) => {
	const [next] = hidden;
	if (!next) return null;
	const others = hidden.length - 1;
	return (
		<Card className="text-center">
			<Lock className="mx-auto mb-2 h-6 w-6 text-aether-300/80" aria-hidden />
			<h3 className="font-display text-lg text-bone-50">
				Affrontement {next.number} · palier {next.tier}
			</h3>
			<p className="mt-1 text-sm font-lore italic text-bone-400">
				Il se révélera quand vous aurez vaincu la Némésis de l'affrontement{" "}
				{next.number - 1}.
				{others > 0 &&
					` Encore ${others} ${plural(others, "affrontement")} ${plural(others, "caché")} ensuite.`}
			</p>
			<Button
				variant="secondary"
				size="sm"
				className="mx-auto mt-3"
				onClick={onReveal}
			>
				<Eye className="h-4 w-4" aria-hidden="true" />
				Révéler maintenant
			</Button>
		</Card>
	);
};
