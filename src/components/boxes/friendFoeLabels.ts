import type { FriendFoe } from "../../types";
import { getContentSource, getSourceLabel } from "../../utils/contentSource";

export const KIND_LABEL = { friend: "Ami", foe: "Ennemi" } as const;

export const friendFoeFullName = ({ name, title }: FriendFoe): string =>
	title ? `${name}, ${title}` : name;

/** Origine du texte : création de l'auteur, ou traduction maison. */
export const friendFoeTags = (friendFoe: FriendFoe): string | null =>
	getSourceLabel(
		getContentSource(friendFoe.expansion, friendFoe.houseTranslation),
	);
