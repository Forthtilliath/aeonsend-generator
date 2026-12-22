import { Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Expedition } from "../../types";
import { plural } from "../../utils/helpers";
import { parseShareHash, type ShareImport } from "../../utils/shareLink";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Modal } from "../ui/Modal";

interface SharedLinkPromptProps {
	/** L'expédition du lien, à afficher (l'actuelle reste dans l'historique). */
	onShow: (expedition: Expedition) => void;
}

/**
 * Lien de partage ouvert (`#/partage/…`) : l'expédition est vérifiée, puis
 * affichée seulement si le joueur l'accepte. L'ancre est retirée de l'adresse
 * aussitôt lue, pour qu'un rechargement ne repose pas la question.
 */
const useSharedLink = (): [ShareImport | null, () => void] => {
	const [pending, setPending] = useState<ShareImport | null>(null);
	useEffect(() => {
		const read = (): void => {
			const result = parseShareHash(window.location.hash);
			if (!result) return;
			window.history.replaceState(
				null,
				"",
				window.location.pathname + window.location.search,
			);
			setPending(result);
		};
		read();
		window.addEventListener("hashchange", read);
		return () => window.removeEventListener("hashchange", read);
	}, []);
	return [pending, () => setPending(null)];
};

/** Résumé sans spoiler : pas de Némésis, la campagne se découvre en jouant. */
const summary = ({ battles, numPlayers }: Expedition): string =>
	`${
		battles.length > 1
			? `Campagne de ${battles.length} affrontements`
			: "Affrontement unique"
	} pour ${numPlayers} ${plural(numPlayers, "joueur")}.`;

export const SharedLinkPrompt = ({ onShow }: SharedLinkPromptProps) => {
	const [pending, dismiss] = useSharedLink();
	if (!pending) return null;

	return (
		<Modal isOpen onClose={dismiss} showCloseButton={false}>
			{(titleId) => (
				<Card className="text-center">
					<Link2
						className="mx-auto mb-2 h-6 w-6 text-aether-300/80"
						aria-hidden="true"
					/>
					<h2 id={titleId} className="font-display text-2xl text-bone-50">
						Expédition partagée
					</h2>
					{pending.ok ? (
						<>
							<p className="mt-2 text-bone-200">
								{summary(pending.expedition)}
							</p>
							<p className="mt-1 text-sm italic text-bone-400">
								L'afficher ? L'expédition en cours, s'il y en a une, reste dans
								l'historique.
							</p>
							<div className="mt-4 flex justify-center gap-2">
								<Button variant="ghost" onClick={dismiss}>
									Ignorer
								</Button>
								<Button
									onClick={() => {
										onShow(pending.expedition);
										dismiss();
									}}
								>
									Afficher
								</Button>
							</div>
						</>
					) : (
						<>
							<p role="alert" className="mt-2 text-ember-300">
								{pending.error}
							</p>
							<Button
								variant="secondary"
								className="mx-auto mt-4"
								onClick={dismiss}
							>
								Fermer
							</Button>
						</>
					)}
				</Card>
			)}
		</Modal>
	);
};
