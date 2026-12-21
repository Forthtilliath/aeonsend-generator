import type { ReactNode } from "react";
import { isCreation, US_ONLY_EXPANSIONS } from "../../data/expansions";
import type { FriendFoe, FriendFoeCard } from "../../types";
import { getFriendFoeGaps } from "../../utils/boxContents";
import { CardText } from "../expedition/CardText";
import { Gaps } from "./BoxGaps";

const KIND_LABEL = { friend: "Ami", foe: "Ennemi" } as const;

const fullName = ({ name, title }: FriendFoe): string =>
	title ? `${name}, ${title}` : name;

/** Noms des cartes, avec leur texte quand il est saisi. */
const CardList = ({ cards }: { cards: FriendFoeCard[] }) =>
	cards.some((card) => card.description) ? (
		<ul className="space-y-1.5">
			{cards.map((card) => (
				<li key={card.name}>
					<span className="text-sm font-semibold text-bone-100">
						{card.name}
					</span>
					{card.description && (
						<CardText card={{ description: card.description }} />
					)}
				</li>
			))}
		</ul>
	) : (
		<p className="text-sm text-bone-200">
			{cards.map((card) => card.name).join(", ")}
		</p>
	);

const Line = ({ label, children }: { label: string; children: ReactNode }) => (
	<div>
		<span className="text-xs uppercase tracking-wider text-bone-400">
			{label}
		</span>
		<div className="mt-0.5">{children}</div>
	</div>
);

interface FriendFoeItemProps {
	friendFoe: FriendFoe;
	/** Données encore à saisir : utile dans la page des boîtes, pas au tirage. */
	showGaps?: boolean;
}

/** Plateau d'un ami ou d'un ennemi, replié sur son nom et sa capacité. */
export const FriendFoeItem = ({
	friendFoe,
	showGaps = false,
}: FriendFoeItemProps) => {
	const creation = isCreation(friendFoe.expansion);
	const translated =
		friendFoe.houseTranslation || US_ONLY_EXPANSIONS.has(friendFoe.expansion);
	return (
		<details
			className={`friend-foe group rounded-[3px] border bg-abyss-850/60 px-3 py-2 ${
				friendFoe.kind === "friend"
					? "border-aether-700/70"
					: "border-ember-800/70"
			}`}
		>
			<summary className="cursor-pointer list-none">
				<span className="flex items-baseline justify-between gap-2">
					<span className="font-semibold text-bone-50">
						{fullName(friendFoe)}
					</span>
					<span
						className={`shrink-0 text-xs ${
							friendFoe.kind === "friend" ? "text-aether-300" : "text-ember-300"
						}`}
					>
						{KIND_LABEL[friendFoe.kind]}
					</span>
				</span>
				<span className="block text-xs italic text-bone-300">
					{friendFoe.abilityTitle} · {friendFoe.abilityCharge} charges
					{creation ? " · création" : translated ? " · traduction maison" : ""}
				</span>
				{showGaps && <Gaps gaps={getFriendFoeGaps(friendFoe)} />}
			</summary>
			<div className="mt-3 space-y-2 border-t border-abyss-700/70 pt-2">
				<Line label={`Capacité (${friendFoe.abilityCharge} charges)`}>
					<CardText card={{ description: friendFoe.abilityDescription }} />
				</Line>
				{friendFoe.setup && (
					<Line label="Mise en place">
						<CardText card={{ description: friendFoe.setup }} />
					</Line>
				)}
				{friendFoe.rule && (
					<Line label="Règle">
						<CardText card={{ description: friendFoe.rule }} />
					</Line>
				)}
				<Line label="Paquet">
					<CardList cards={friendFoe.deck} />
				</Line>
				{friendFoe.extraCards && (
					<Line label="Cartes mises de côté">
						<CardList cards={friendFoe.extraCards} />
					</Line>
				)}
				{friendFoe.nameEn && (
					<p className="text-xs italic text-bone-400" lang="en">
						{friendFoe.nameEn}
					</p>
				)}
			</div>
		</details>
	);
};

/** Amis puis ennemis d'une boîte ; un appui déplie le plateau. */
export const FriendFoeList = ({ items }: { items: FriendFoe[] }) => (
	<ul className="grid gap-2 sm:grid-cols-2 sm:items-start">
		{items.map((friendFoe) => (
			<li key={friendFoe.id}>
				<FriendFoeItem friendFoe={friendFoe} showGaps />
			</li>
		))}
	</ul>
);
