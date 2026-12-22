import { downloadTextBlob } from "@forthtilliath/ts-kit";
import { FileText } from "lucide-react";
import { Fragment } from "react";
import type { useExpedition } from "../../hooks/useExpedition";
import type { Expedition, Mage, SupplyCard } from "../../types";
import { buildExpeditionText, expeditionFileName } from "../../utils/exportTxt";
import { storyBefore } from "../../utils/story";
import { getExcessBySlotType } from "../../utils/supply";
import { Button } from "../ui/Button";
import { BattleCard } from "./BattleCard";
import { HiddenBattles } from "./HiddenBattles";
import { StoryBlock } from "./StoryBlock";

type ExpeditionActions = Pick<
	ReturnType<typeof useExpedition>,
	| "resetMarket"
	| "rerollCard"
	| "removeCard"
	| "rerollFriendFoe"
	| "setResult"
	| "revealNext"
	| "toggleTeamMage"
>;

interface ExpeditionResultsProps {
	expedition: Expedition;
	actions: ExpeditionActions;
	replaceOnReroll: boolean;
	onCardClick: (card: SupplyCard) => void;
	onMageClick: (mage: Mage) => void;
}

export const ExpeditionResults = ({
	expedition,
	actions,
	replaceOnReroll,
	onCardClick,
	onMageClick,
}: ExpeditionResultsProps) => {
	const { battles, story } = expedition;
	const isCampaign = battles.length > 1;
	// Campagne pas à pas : les affrontements suivants restent cachés.
	const revealed = expedition.revealedBattles ?? battles.length;
	const hidden = battles.slice(revealed);

	return (
		<div className="space-y-4" id="expedition-results">
			<Button
				onClick={() =>
					downloadTextBlob(
						expeditionFileName(expedition),
						buildExpeditionText(expedition),
					)
				}
				variant="secondary"
				className="w-full"
			>
				<FileText className="w-5 h-5" />
				Télécharger en TXT
			</Button>

			<StoryBlock
				title="Prologue"
				text={storyBefore(expedition, 0) ?? story.intro}
			/>

			{battles.slice(0, revealed).map((battle, idx) => {
				const transition = idx > 0 ? storyBefore(expedition, idx) : undefined;
				return (
					// Clé liée au tirage : un nouveau tirage remonte la carte et rejoue ses
					// animations, même s'il retombe sur la même Némésis.
					<Fragment key={`${expedition.id}-${battle.number}`}>
						{transition && (
							<StoryBlock
								title={`Avant l'affrontement ${battle.number}`}
								text={transition}
							/>
						)}
						<BattleCard
							battle={battle}
							numPlayers={expedition.numPlayers}
							excessBySlotType={getExcessBySlotType(
								battle.supply,
								expedition.marketConfig,
							)}
							onResetMarket={() => actions.resetMarket(idx)}
							onCardClick={onCardClick}
							onMageClick={onMageClick}
							onRemoveCard={(position) => actions.removeCard(idx, position)}
							onRerollCard={(position) =>
								actions.rerollCard(idx, position, replaceOnReroll)
							}
							onRerollFriendFoe={(kind) => actions.rerollFriendFoe(idx, kind)}
							onSetResult={(result) => actions.setResult(idx, result)}
							onToggleTeam={(mageId) => actions.toggleTeamMage(idx, mageId)}
						/>
					</Fragment>
				);
			})}

			{hidden.length > 0 ? (
				<HiddenBattles hidden={hidden} onReveal={actions.revealNext} />
			) : (
				<StoryBlock
					title={isCampaign ? "Épilogue" : "Et ensuite ?"}
					text={story.epilogue}
				/>
			)}
		</div>
	);
};
