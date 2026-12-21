/**
 * Déploiement d'aperçu Vercel de la PR, lancé par la CI (étape « Aperçu Vercel »).
 * Envoie les fichiers suivis par git, comme le ferait un clone, laisse Vercel
 * installer et construire avec sa propre configuration, et échoue si le
 * déploiement échoue. Jamais de production (voir VercelClient.createPreview).
 *
 * Variables d'environnement :
 * - VERCEL_TOKEN : jeton Vercel (secret Gitea) ;
 * - VERCEL_PROJECT : nom ou identifiant du projet Vercel ;
 * - VERCEL_SCOPE : équipe du projet, « slug=<équipe> » ou « teamId=<id> ».
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
	type Deployment,
	type DeploymentFile,
	missingShas,
	VercelClient,
} from "./vercel/api.ts";

const POLL_MS = 5_000;
const TIMEOUT_MS = 15 * 60_000;
const UPLOAD_CONCURRENCY = 8;
const LOG_LINES = 60;
const FINAL_STATES = new Set(["READY", "ERROR", "CANCELED", "BLOCKED"]);

type LocalFile = DeploymentFile & { content: Uint8Array };

const token = process.env.VERCEL_TOKEN ?? "";
const project = process.env.VERCEL_PROJECT ?? "";
const scope = process.env.VERCEL_SCOPE ?? "";
if (!token || !/^[\w.-]+$/.test(project)) {
	console.error("VERCEL_TOKEN et VERCEL_PROJECT sont requis.");
	process.exit(2);
}
if (scope && !/^(?:teamId|slug)=[\w-]+$/.test(scope)) {
	console.error("VERCEL_SCOPE attendu : « slug=<équipe> » ou « teamId=<id> ».");
	process.exit(2);
}
const client = new VercelClient(token, scope);

/**
 * vercel.json envoyé avec l'aperçu : l'étape d'ignore est forcée à « construire »
 * (elle est vérifiée à part par check-vercel-ignore.sh, et ne doit pas annuler
 * un aperçu qui ne vient pas de git).
 */
function previewVercelJson(): Uint8Array {
	const config = JSON.parse(readFileSync("vercel.json", "utf8"));
	config.ignoreCommand = "exit 1";
	return Buffer.from(`${JSON.stringify(config, null, 2)}\n`);
}

function readTrackedFiles(): LocalFile[] {
	const paths = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
		.split("\0")
		.filter(Boolean);
	return paths.map((file) => {
		const content =
			file === "vercel.json" ? previewVercelJson() : readFileSync(file);
		const sha = createHash("sha1").update(content).digest("hex");
		return { file, sha, size: content.byteLength, content };
	});
}

async function upload(files: LocalFile[]): Promise<void> {
	const queue = [...new Map(files.map((f) => [f.sha, f])).values()];
	console.log(`Envoi de ${queue.length} fichiers à Vercel…`);
	const worker = async () => {
		for (let f = queue.shift(); f; f = queue.shift()) {
			await client.uploadFile(f.sha, f.content);
		}
	};
	await Promise.all(Array.from({ length: UPLOAD_CONCURRENCY }, worker));
}

/** Crée l'aperçu, en envoyant d'abord les fichiers que Vercel n'a pas. */
async function createPreview(files: LocalFile[]): Promise<Deployment> {
	const refs = files.map(({ file, sha, size }) => ({ file, sha, size }));
	const commit = execFileSync("git", ["rev-parse", "HEAD"], {
		encoding: "utf8",
	}).trim();
	const meta = { source: "gitea-ci", commit };
	try {
		return await client.createPreview(project, refs, meta);
	} catch (error) {
		const missing = missingShas(error);
		if (missing === undefined) throw error;
		// Liste absente ou vide : tout renvoyer, Vercel ignore les doublons.
		const wanted = new Set(missing);
		await upload(wanted.size ? files.filter((f) => wanted.has(f.sha)) : files);
		return client.createPreview(project, refs, meta);
	}
}

async function waitForFinalState(deployment: Deployment): Promise<Deployment> {
	const start = Date.now();
	let current = deployment;
	let shown = "";
	while (!FINAL_STATES.has(current.readyState)) {
		if (current.readyState !== shown) {
			shown = current.readyState;
			console.log(`État : ${shown}`);
		}
		if (Date.now() - start > TIMEOUT_MS) {
			throw new Error("Aperçu Vercel toujours en cours après 15 min.");
		}
		await new Promise((resolve) => setTimeout(resolve, POLL_MS));
		current = await client.getDeployment(current.id);
	}
	return current;
}

try {
	const files = readTrackedFiles();
	const created = await createPreview(files);
	console.log(`Aperçu ${created.id} créé (${files.length} fichiers).`);
	const final = await waitForFinalState(created);
	if (final.readyState === "READY") {
		console.log(`Aperçu Vercel prêt : https://${final.url}`);
		process.exit(0);
	}
	console.error(
		`Aperçu Vercel en échec (${final.readyState}) : ${final.errorCode ?? ""} ${final.errorMessage ?? final.readyStateReason ?? ""}`,
	);
	const logs = await client.buildLogs(final.id).catch(() => []);
	console.error(logs.slice(-LOG_LINES).join("\n"));
	process.exit(1);
} catch (error) {
	console.error(error instanceof Error ? error.message : String(error));
	process.exit(1);
}
