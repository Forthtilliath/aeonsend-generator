/**
 * Client minimal de l'API REST de Vercel, pour le déploiement d'aperçu de la CI
 * (scripts/vercel-preview.ts). Sans dépendance : il tourne avant `bun install`.
 * Doc : https://vercel.com/docs/rest-api/reference/endpoints/deployments
 */

const API = "https://api.vercel.com";

export type DeploymentFile = { file: string; sha: string; size: number };

export type ReadyState =
	| "QUEUED"
	| "INITIALIZING"
	| "BUILDING"
	| "READY"
	| "ERROR"
	| "CANCELED"
	| "BLOCKED";

export type Deployment = {
	id: string;
	url: string;
	readyState: ReadyState;
	errorCode?: string;
	errorMessage?: string | null;
	readyStateReason?: string;
};

/** Déploiement tel que le liste GET /v7/deployments (`uid` au lieu d'`id`). */
export type ListedDeployment = {
	uid: string;
	url: string | null;
	readyState?: ReadyState;
	state?: ReadyState;
	errorMessage?: string | null;
};

type ApiError = { code?: string; message?: string; missing?: unknown };

export class VercelApiError extends Error {
	readonly status: number;
	readonly body: { error?: ApiError };

	constructor(status: number, body: { error?: ApiError }) {
		super(
			`Vercel a répondu ${status} : ${body.error?.code ?? "?"} — ${body.error?.message ?? ""}`,
		);
		this.status = status;
		this.body = body;
	}
}

export class VercelClient {
	readonly #token: string;
	readonly #scope: string;

	/** scope : « teamId=… » ou « slug=… » (équipe du projet), ou vide. */
	constructor(token: string, scope: string) {
		this.#token = token;
		this.#scope = scope;
	}

	async #request(
		path: string,
		init: RequestInit & { query?: string } = {},
	): Promise<unknown> {
		const query = [init.query, this.#scope].filter(Boolean).join("&");
		const res = await fetch(`${API}${path}${query ? `?${query}` : ""}`, {
			...init,
			headers: { Authorization: `Bearer ${this.#token}`, ...init.headers },
		});
		const text = await res.text();
		let body: unknown = {};
		try {
			if (text) body = JSON.parse(text);
		} catch {
			// Page d'erreur non JSON (ex. 502 d'un intermédiaire).
			body = { error: { message: text.slice(0, 200) } };
		}
		if (!res.ok) {
			throw new VercelApiError(res.status, body as { error?: ApiError });
		}
		return body;
	}

	/** Envoie le contenu d'un fichier, identifié par son SHA-1. */
	async uploadFile(sha: string, content: Uint8Array): Promise<void> {
		await this.#request("/v2/files", {
			method: "POST",
			headers: {
				"Content-Type": "application/octet-stream",
				"x-vercel-digest": sha,
				"Content-Length": String(content.byteLength),
			},
			body: content,
		});
	}

	/**
	 * Crée un déploiement d'APERÇU : `target` n'est jamais transmis, donc
	 * jamais de production. Échoue en « missing_files » si des fichiers
	 * n'ont pas encore été envoyés.
	 */
	async createPreview(
		project: string,
		files: DeploymentFile[],
		meta: Record<string, string>,
	): Promise<Deployment> {
		return (await this.#request("/v13/deployments", {
			method: "POST",
			query: "forceNew=1&skipAutoDetectionConfirmation=1",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: project, project, files, meta }),
		})) as Deployment;
	}

	async getDeployment(id: string): Promise<Deployment> {
		return (await this.#request(
			`/v13/deployments/${encodeURIComponent(id)}`,
		)) as Deployment;
	}

	/** Déploiements de production d'un commit, du plus récent au plus ancien. */
	async listProductionDeployments(
		project: string,
		sha: string,
	): Promise<ListedDeployment[]> {
		const query = new URLSearchParams({
			projectId: project,
			sha,
			target: "production",
			limit: "5",
		});
		const { deployments } = (await this.#request("/v7/deployments", {
			query: query.toString(),
		})) as { deployments?: unknown };
		return Array.isArray(deployments) ? deployments : [];
	}

	/** Lignes du journal de build (sans suivi en direct). */
	async buildLogs(id: string): Promise<string[]> {
		const events = (await this.#request(
			`/v3/deployments/${encodeURIComponent(id)}/events`,
			{ query: "builds=1&limit=-1&follow=0" },
		)) as { text?: string; payload?: { text?: string } }[];
		return events
			.map((event) => event.payload?.text ?? event.text ?? "")
			.filter((line) => line !== "");
	}
}

/** SHA-1 des fichiers que Vercel dit ne pas avoir, si l'erreur les liste. */
export function missingShas(error: unknown): string[] | undefined {
	if (!(error instanceof VercelApiError)) return undefined;
	if (error.body.error?.code !== "missing_files") return undefined;
	const missing = error.body.error.missing;
	return Array.isArray(missing)
		? missing.filter((sha): sha is string => typeof sha === "string")
		: [];
}
