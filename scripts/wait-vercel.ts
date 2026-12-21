// Attend le déploiement de production Vercel d'un commit de main (après l'envoi
// du miroir sur GitHub) et échoue si ce déploiement échoue.
// Passe par l'API Vercel, pas par celle de GitHub : une erreur d'accès y est
// une erreur franche, jamais un « rien à signaler ».
// Usage : bun scripts/wait-vercel.ts <commit>
// Variables d'environnement : VERCEL_TOKEN, VERCEL_PROJECT, VERCEL_SCOPE
// (mêmes valeurs que pour scripts/vercel-preview.ts).
import {
	type ListedDeployment,
	VercelApiError,
	VercelClient,
} from "./vercel/api.ts";

const POLL_MS = 20_000;
// Vercel crée un déploiement même pour un build ignoré (état CANCELED) :
// rien du tout passé ce délai, c'est que GitHub ne l'a pas prévenu.
const NO_DEPLOYMENT_MS = 10 * 60_000;
const TIMEOUT_MS = 20 * 60_000;
const LOG_LINES = 60;

const [sha = ""] = process.argv.slice(2);
const token = process.env.VERCEL_TOKEN ?? "";
const project = process.env.VERCEL_PROJECT ?? "";
const scope = process.env.VERCEL_SCOPE ?? "";
if (!/^[0-9a-f]{40}$/.test(sha) || !token || !/^[\w.-]+$/.test(project)) {
	console.error(
		"Usage : VERCEL_TOKEN=… VERCEL_PROJECT=… bun scripts/wait-vercel.ts <commit>",
	);
	process.exit(2);
}
if (scope && !/^(?:teamId|slug)=[\w-]+$/.test(scope)) {
	console.error("VERCEL_SCOPE attendu : « slug=<équipe> » ou « teamId=<id> ».");
	process.exit(2);
}
const client = new VercelClient(token, scope);

/**
 * Dernier déploiement de production du commit, ou undefined (pas encore créé,
 * ou erreur passagère). Une erreur d'accès, elle, arrête tout.
 */
async function latestDeployment(): Promise<ListedDeployment | undefined> {
	try {
		return (await client.listProductionDeployments(project, sha))[0];
	} catch (error) {
		if (
			error instanceof VercelApiError &&
			error.status < 500 &&
			error.status !== 429
		) {
			throw error;
		}
		const reason = error instanceof Error ? error.message : String(error);
		console.log(`Vercel indisponible (${reason}), nouvel essai.`);
		return undefined;
	}
}

async function waitForDeployment(): Promise<number> {
	const start = Date.now();
	let shown = "";
	while (true) {
		const deployment = await latestDeployment();
		const state = deployment?.readyState ?? deployment?.state;
		if (state && state !== shown) {
			shown = state;
			console.log(`État : ${state}`);
		}
		if (deployment && state === "READY") {
			console.log(`Déploiement Vercel réussi : https://${deployment.url}`);
			return 0;
		}
		if (state === "CANCELED") {
			console.log(
				"Déploiement annulé par Vercel (build ignoré : seuls des .md).",
			);
			return 0;
		}
		if (deployment && (state === "ERROR" || state === "BLOCKED")) {
			console.error(
				`Déploiement Vercel en échec : ${deployment.errorMessage ?? ""}`,
			);
			const logs = await client.buildLogs(deployment.uid).catch(() => []);
			console.error(logs.slice(-LOG_LINES).join("\n"));
			return 1;
		}

		const elapsed = Date.now() - start;
		if (!deployment && elapsed > NO_DEPLOYMENT_MS) {
			throw new Error(
				"Aucun déploiement Vercel pour ce commit après 10 min : intégration GitHub de Vercel à vérifier.",
			);
		}
		if (elapsed > TIMEOUT_MS) {
			throw new Error("Déploiement Vercel toujours en cours après 20 min.");
		}
		await new Promise((resolve) => setTimeout(resolve, POLL_MS));
	}
}

console.log(`Attente du déploiement Vercel de ${sha.slice(0, 7)}…`);
try {
	process.exit(await waitForDeployment());
} catch (error) {
	console.error(error instanceof Error ? error.message : String(error));
	process.exit(1);
}
