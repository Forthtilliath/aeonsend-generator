// Attend le statut « Vercel » d'un commit sur GitHub (déploiement de main après
// l'envoi du miroir) et échoue si le déploiement a échoué.
// Usage : bun scripts/wait-vercel.ts <propriétaire/dépôt> <commit>
// Dépôt public : API GitHub sans jeton (60 requêtes par heure et par adresse).

const POLL_MS = 30_000;
// Sans aucun statut passé ce délai : Vercel n'a rien lancé (build ignoré).
const NO_STATUS_MS = 5 * 60_000;
const TIMEOUT_MS = 20 * 60_000;

type CommitStatus = {
	context: string;
	state: "pending" | "success" | "failure" | "error";
	description: string | null;
	target_url: string | null;
};

const [repo = "", sha = ""] = process.argv.slice(2);
if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^[0-9a-f]{40}$/.test(sha)) {
	console.error(
		"Usage : bun scripts/wait-vercel.ts <propriétaire/dépôt> <commit>",
	);
	process.exit(2);
}

/** Dernier statut Vercel du commit, ou undefined s'il n'y en a pas encore. */
async function fetchVercelStatus(): Promise<CommitStatus | undefined> {
	const url = `https://api.github.com/repos/${repo}/commits/${sha}/statuses?per_page=100`;
	try {
		const res = await fetch(url, {
			headers: {
				Accept: "application/vnd.github+json",
				"User-Agent": "gitea-ci",
			},
		});
		if (!res.ok) {
			console.log(`GitHub a répondu ${res.status}, nouvel essai.`);
			return undefined;
		}
		const statuses = (await res.json()) as CommitStatus[];
		// GitHub les renvoie du plus récent au plus ancien.
		return statuses.find((s) => s.context === "Vercel");
	} catch (error) {
		console.log(`GitHub injoignable (${String(error)}), nouvel essai.`);
		return undefined;
	}
}

const start = Date.now();
let seen = false;
console.log(`Attente du déploiement Vercel de ${sha.slice(0, 7)}…`);

while (true) {
	const status = await fetchVercelStatus();
	const details =
		`${status?.description ?? ""}\n${status?.target_url ?? ""}`.trim();

	if (status) seen = true;
	if (status?.state === "success") {
		console.log(`Déploiement Vercel réussi.\n${details}`);
		process.exit(0);
	}
	if (status?.state === "failure" || status?.state === "error") {
		if (/cancel/i.test(status.description ?? "")) {
			console.log(`Déploiement annulé par Vercel (build ignoré).\n${details}`);
			process.exit(0);
		}
		console.error(`Déploiement Vercel en échec.\n${details}`);
		process.exit(1);
	}

	const elapsed = Date.now() - start;
	if (!seen && elapsed > NO_STATUS_MS) {
		console.log(
			"Aucun statut Vercel : build probablement ignoré (seuls des .md ont changé).",
		);
		process.exit(0);
	}
	if (elapsed > TIMEOUT_MS) {
		console.error(
			`Déploiement Vercel toujours en cours après 20 min.\n${details}`,
		);
		process.exit(1);
	}
	await new Promise((resolve) => setTimeout(resolve, POLL_MS));
}
