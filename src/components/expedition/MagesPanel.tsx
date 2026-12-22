import { Check, Info } from "lucide-react";
import type { CSSProperties } from "react";
import type { Mage } from "../../types";
import { BreachIcons } from "./BreachIcons";

interface MagesPanelProps {
	mages: Mage[];
	numPlayers: number;
	/** Id des mages retenus dans l'équipe (mages en surnombre). */
	team?: string[];
	onMageClick: (mage: Mage) => void;
	onToggleTeam: (mageId: string) => void;
}

const teamHint = (picked: number, numPlayers: number): string =>
	picked >= numPlayers
		? `Équipe complète (${picked}/${numPlayers}) : retirez un mage pour en changer.`
		: `Plus de mages que de joueurs : retenez votre équipe (${picked}/${numPlayers}).`;

/** Mages tirés pour un affrontement, affichés dans sa carte. */
export const MagesPanel = ({
	mages,
	numPlayers,
	team = [],
	onMageClick,
	onToggleTeam,
}: MagesPanelProps) => {
	const choosing = mages.length > numPlayers;
	const full = team.length >= numPlayers;

	return (
		<section className="mb-5">
			<h3 className="rune-title text-base mb-1">Vos mages ({mages.length})</h3>
			<p className="text-sm text-bone-400 font-lore italic mb-3">
				{choosing
					? teamHint(team.length, numPlayers)
					: "Votre équipe pour cet affrontement."}
			</p>
			<div className="grid gap-2 grid-cols-2 md:grid-cols-4">
				{mages.map((mage, idx) => {
					const picked = team.includes(mage.id);
					const dimmed = choosing && full && !picked;
					return (
						<div
							key={mage.id}
							className={`anim-rise flex flex-col gap-1 transition-opacity ${
								dimmed ? "opacity-55" : ""
							}`}
							style={{ "--delay": `${0.5 + idx * 0.1}s` } as CSSProperties}
						>
							<button
								type="button"
								onClick={() => onMageClick(mage)}
								className={`group rune-panel rune-panel--sunken flex-1 p-3 text-center transition-[filter] hover:brightness-125 focus-visible:brightness-125 ${
									picked ? "ring-1 ring-aether-400/80" : ""
								}`}
								aria-label={`${mage.name} : voir la fiche du mage`}
								// Infobulle au survol (PC) : boîte et pouvoir, sans ouvrir la fiche.
								title={`${mage.expansion}\n${mage.abilityTitle} : ${mage.abilityDescription}`}
							>
								<Info
									className="absolute top-2 right-2 w-3.5 h-3.5 text-bone-500 group-hover:text-aether-300 transition-colors"
									aria-hidden="true"
								/>
								<span className="block font-display text-base text-bone-50 tracking-wide">
									{mage.name}
								</span>
								<span className="block text-xs font-lore italic text-aether-300/90 mb-3">
									{mage.title}
								</span>
								<BreachIcons breachs={mage.breachs} />
								<span className="block text-xs text-bone-400 mt-3">
									{mage.abilityTitle}
									<span className="text-aether-300">
										{" "}
										· {mage.abilityCharge} charges
									</span>
								</span>
							</button>
							{choosing && (
								<button
									type="button"
									onClick={() => onToggleTeam(mage.id)}
									disabled={dimmed}
									aria-pressed={picked}
									aria-label={`Retenir ${mage.name} dans l'équipe`}
									className={`flex items-center justify-center gap-1 rounded-[3px] border px-2 py-1 text-xs transition-colors disabled:cursor-not-allowed ${
										picked
											? "border-aether-400/80 bg-aether-900/70 text-aether-100"
											: "border-abyss-600 text-bone-300 hover:border-aether-500/70 hover:text-aether-200"
									}`}
								>
									{picked && (
										<Check className="h-3.5 w-3.5" aria-hidden="true" />
									)}
									{picked ? "Retenu" : "Retenir"}
								</button>
							)}
						</div>
					);
				})}
			</div>
		</section>
	);
};
