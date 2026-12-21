import type { FriendFoeCard } from "../../types";

/** Carte d'ami ou d'ennemi dont seul le nom est saisi (texte à venir). */
export const card = (name: string, nameEn: string): FriendFoeCard => ({
	name,
	nameEn,
});
