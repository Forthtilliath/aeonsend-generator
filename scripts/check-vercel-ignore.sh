#!/usr/bin/env bash
# Rejoue l'étape « Ignored Build Step » de Vercel (ignoreCommand de vercel.json)
# dans les conditions de Vercel, un clone limité aux 10 derniers commits, et
# vérifie sa décision : 0 = déploiement ignoré, 1 = construit, autre = échec.
# Porte sur le dernier commit (les modifications non commitées sont ignorées).
# Usage : bash scripts/check-vercel-ignore.sh

set -euo pipefail

root="$(git rev-parse --show-toplevel)"
cd "$root"
cmd="$(bun -e 'console.log((await Bun.file("vercel.json").json()).ignoreCommand)')"
echo "Commande Vercel : $cmd"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
git -C "$work" init -q
git -C "$work" fetch -q --no-tags --depth 10 "file://$root" HEAD
git -C "$work" checkout -q --detach FETCH_HEAD

failed=0

# check <cas> <branche> <commit du dernier déploiement> <code attendu>
check() {
	local code=0
	(cd "$work" && VERCEL_GIT_COMMIT_REF="$2" VERCEL_GIT_PREVIOUS_SHA="$3" sh -c "$cmd" >/dev/null) || code=$?
	if [ "$code" = "$4" ]; then
		echo "ok : $1 (code $code)"
	else
		echo "ÉCHEC : $1 (code $code, attendu $4)"
		failed=1
	fi
}

head="$(git rev-parse HEAD)"
check "autre branche que main" "feature" "$head" 0
check "aucun déploiement précédent" "main" "" 1
check "rien de changé depuis le dernier déploiement" "main" "$head" 0

# Cas du 2026-12-20 : plus de 10 commits depuis le dernier déploiement réussi.
if outside="$(git rev-parse -q --verify HEAD~10)"; then
	check "dernier déploiement absent du clone" "main" "$outside" 1
fi

expected=1
git diff --quiet HEAD~1 HEAD -- . ':(exclude)*.md' && expected=0
check "dernier déploiement au commit précédent" "main" "$(git rev-parse HEAD~1)" "$expected"

exit "$failed"
