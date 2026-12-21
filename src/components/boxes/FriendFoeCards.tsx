import type { ReactNode } from "react";
import type { FriendFoe, FriendFoeCard } from "../../types";
import { CardText } from "../expedition/CardText";

/** Jauge de charges de la capacité, une pastille par charge. */
const ChargePips = ({ count }: { count: number }) => (
	<span className="ff-pips" role="img" aria-label={`${count} charges`}>
		{Array.from({ length: count }, (_, index) => index + 1).map((charge) => (
			<span key={charge} className="ff-pips__pip" />
		))}
	</span>
);

const BoardSection = ({
	label,
	aside,
	children,
}: {
	label: string;
	aside?: ReactNode;
	children: ReactNode;
}) => (
	<div className="ff-board__section">
		<span className="ff-board__label">
			{label}
			{aside}
		</span>
		{children}
	</div>
);

/** Plateau : capacité, mise en place et règle, sur le cadre clair des cartes. */
export const FriendFoeBoard = ({ friendFoe }: { friendFoe: FriendFoe }) => (
	<div className="ff-board">
		<BoardSection
			label="Capacité"
			aside={<ChargePips count={friendFoe.abilityCharge} />}
		>
			<span className="ff-board__title">{friendFoe.abilityTitle}</span>
			<CardText card={{ description: friendFoe.abilityDescription }} />
		</BoardSection>
		{friendFoe.setup && (
			<BoardSection label="Mise en place">
				<CardText card={{ description: friendFoe.setup }} />
			</BoardSection>
		)}
		{friendFoe.rule && (
			<BoardSection label="Règle">
				<CardText card={{ description: friendFoe.rule }} />
			</BoardSection>
		)}
	</div>
);

/** Carte du paquet ou mise de côté, au visuel des cartes du jeu. */
const FriendFoeCardFace = ({
	card,
	plate,
}: {
	card: FriendFoeCard;
	plate?: string;
}) => (
	<li className={`ff-card ${plate ? "ff-card--plated" : ""}`}>
		<span className="ff-card__panel">
			<span className="ff-card__name">{card.name}</span>
			{card.description ? (
				<CardText card={{ description: card.description }} />
			) : (
				<span className="ff-card__missing">Texte à saisir</span>
			)}
		</span>
		{plate && <span className="game-card__type">{plate}</span>}
	</li>
);

/** Rangée de cartes sous un intitulé (paquet, cartes mises de côté). */
export const FriendFoeCardRow = ({
	title,
	cards,
	plate,
}: {
	title: string;
	cards: FriendFoeCard[];
	plate?: string;
}) => (
	<section>
		<h4 className="ff-heading">
			{title}
			<span className="ff-heading__count">
				{cards.length} carte{cards.length > 1 ? "s" : ""}
			</span>
		</h4>
		<ul className="ff-cards">
			{cards.map((card) => (
				<FriendFoeCardFace key={card.name} card={card} plate={plate} />
			))}
		</ul>
	</section>
);
