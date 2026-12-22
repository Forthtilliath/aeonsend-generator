/**
 * Partage d'un fichier par le menu du système (Web Share API : Drive,
 * messagerie, e-mail… sur Android). Absent du navigateur : le bouton est masqué.
 */

/**
 * Fichier texte prêt à partager, ou null si le navigateur ne partage pas de
 * fichier. Chrome refuse le JSON au partage : le même contenu part alors en
 * `.txt`, que l'import accepte aussi.
 */
export const shareableFile = (name: string, text: string): File | null => {
	if (typeof navigator === "undefined" || !navigator.canShare) return null;
	const json = new File([text], name, { type: "application/json" });
	if (navigator.canShare({ files: [json] })) return json;
	const txt = new File([text], name.replace(/\.json$/, ".txt"), {
		type: "text/plain",
	});
	return navigator.canShare({ files: [txt] }) ? txt : null;
};

export type ShareOutcome = "shared" | "cancelled" | "failed";

export const shareFile = async (
	file: File,
	title: string,
): Promise<ShareOutcome> => {
	try {
		await navigator.share({ files: [file], title });
		return "shared";
	} catch (error) {
		return error instanceof DOMException && error.name === "AbortError"
			? "cancelled"
			: "failed";
	}
};
