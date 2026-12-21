const WIKI_ROOT = "https://aeonsend.wiki.gg/wiki/";

/** Page du wiki anglais d'un élément, d'après son nom anglais. */
export const wikiUrl = (nameEn: string): string =>
	WIKI_ROOT + encodeURIComponent(nameEn.trim().replaceAll(" ", "_"));
