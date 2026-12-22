import { randomId } from "@forthtilliath/ts-kit";
import {
	fromStoredExpedition,
	type StoredExpedition,
	storedExpeditionObjectSchema,
} from "../schemas/expedition";
import {
	SHARE_VERSION,
	type SharedExpedition,
	sharedExpeditionSchema,
} from "../schemas/share";
import type { Expedition } from "../types";
import { generateStory } from "./story";

/** Ancre d'un lien de partage : la suite ne quitte jamais le navigateur. */
export const SHARE_PREFIX = "#/partage/";

/** Longueur maximale acceptée, vérifiée avant tout décodage. */
export const MAX_SHARE_LENGTH = 8000;

/** Texte → base64url (sans `+`, `/` ni `=`, sûr dans une URL). */
const toBase64Url = (text: string): string => {
	let binary = "";
	for (const byte of new TextEncoder().encode(text)) {
		binary += String.fromCharCode(byte);
	}
	return btoa(binary)
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replace(/=+$/, "");
};

/** base64url → texte ; lève une erreur sur une entrée invalide. */
const fromBase64Url = (encoded: string): string => {
	const binary = atob(encoded.replaceAll("-", "+").replaceAll("_", "/"));
	const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
	return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
};

/**
 * Forme courte de l'expédition. Chaque carte est rangée dans l'emplacement du
 * marché dont elle vient ; réinitialisations et relances repartent du plus
 * haut compteur restant, comme pour l'historique. Issues et équipe ne sont pas
 * partagées : le destinataire commence la campagne.
 */
export const toSharedExpedition = (
	expedition: Expedition,
): SharedExpedition => {
	const slots = expedition.marketConfig.map((condition) =>
		JSON.stringify(condition),
	);
	const highest = (pick: (b: Expedition["battles"][number]) => number) =>
		Math.max(...expedition.battles.map(pick));
	return {
		v: SHARE_VERSION,
		p: expedition.numPlayers,
		x: expedition.xaxosOutcast,
		r: highest((battle) => battle.remainingResets),
		c: highest((battle) => battle.remainingRerolls),
		m: expedition.marketConfig,
		b: expedition.battles.map((battle) => ({
			t: battle.tier,
			n: battle.nemesis.id,
			g: battle.mages.map((mage) => mage.id),
			...(battle.friend && { f: battle.friend.id }),
			...(battle.foe && { e: battle.foe.id }),
			s: battle.supply.map((card): [string, number] => [
				card.id,
				Math.max(0, slots.indexOf(JSON.stringify(card.criteria))),
			]),
		})),
	};
};

/** Adresse complète du lien de partage, sur la page `base`. */
export const buildShareUrl = (expedition: Expedition, base: string): string =>
	`${base}${SHARE_PREFIX}${toBase64Url(JSON.stringify(toSharedExpedition(expedition)))}`;

export type ShareImport =
	{ ok: true; expedition: Expedition } | { ok: false; error: string };

const REFUSED = "Lien de partage invalide : rien n'a été affiché.";

/** Emplacement vérifié par le schéma (`slot < m.length`) : un manque est un bug. */
const slotCondition = (shared: SharedExpedition, slot: number) => {
	const condition = shared.m[slot];
	if (!condition) throw new Error(`Emplacement introuvable : ${slot}`);
	return condition;
};

/** Expédition complète, nouvel id et nouvelle histoire, depuis un lien validé. */
const fromShared = (shared: SharedExpedition): Expedition | null => {
	const stored: StoredExpedition = {
		version: 1,
		id: randomId(),
		battles: shared.b.map((battle, index) => ({
			number: index + 1,
			tier: battle.t,
			nemesis: battle.n,
			mages: battle.g,
			...(battle.f && { friend: battle.f }),
			...(battle.e && { foe: battle.e }),
			supply: battle.s.map(([id, slot], position) => ({
				id,
				position: position + 1,
				criteria: slotCondition(shared, slot),
			})),
			remainingResets: shared.r,
			remainingRerolls: shared.c,
		})),
		marketConfig: shared.m,
		xaxosOutcast: shared.x,
		numPlayers: shared.p,
		story: { intro: "", transitions: [], epilogue: "" },
	};
	// Deuxième contrôle : les règles de l'expédition enregistrée (bornes, équipe).
	if (!storedExpeditionObjectSchema.safeParse(stored).success) return null;
	const expedition = fromStoredExpedition(stored);
	return {
		...expedition,
		story: generateStory(expedition.battles, expedition.numPlayers),
	};
};

/**
 * Lit l'ancre d'un lien de partage : `null` si ce n'en est pas un, sinon
 * l'expédition, ou un message affichable. Rien n'est appliqué ici.
 */
export const parseShareHash = (hash: string): ShareImport | null => {
	if (!hash.startsWith(SHARE_PREFIX)) return null;
	const encoded = hash.slice(SHARE_PREFIX.length);
	if (encoded.length === 0 || encoded.length > MAX_SHARE_LENGTH) {
		return { ok: false, error: REFUSED };
	}
	let json: unknown;
	try {
		json = JSON.parse(fromBase64Url(encoded));
	} catch {
		return { ok: false, error: REFUSED };
	}
	const parsed = sharedExpeditionSchema.safeParse(json);
	if (!parsed.success) {
		const [issue] = parsed.error.issues;
		return {
			ok: false,
			error:
				issue?.code === "custom" ? `${REFUSED} ${issue.message}.` : REFUSED,
		};
	}
	const expedition = fromShared(parsed.data);
	return expedition ? { ok: true, expedition } : { ok: false, error: REFUSED };
};
