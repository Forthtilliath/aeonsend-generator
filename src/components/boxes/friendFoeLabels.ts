import { isCreation, US_ONLY_EXPANSIONS } from "../../data/expansions";
import type { FriendFoe } from "../../types";

export const KIND_LABEL = { friend: "Ami", foe: "Ennemi" } as const;

export const friendFoeFullName = ({ name, title }: FriendFoe): string =>
	title ? `${name}, ${title}` : name;

/** Origine du texte : création de l'auteur, ou traduction maison. */
export const friendFoeTags = (friendFoe: FriendFoe): string | null => {
	if (isCreation(friendFoe.expansion)) return "création";
	if (friendFoe.houseTranslation || US_ONLY_EXPANSIONS.has(friendFoe.expansion))
		return "traduction maison";
	return null;
};
