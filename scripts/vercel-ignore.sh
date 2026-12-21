#!/bin/sh
# Étape « Ignored Build Step » de Vercel (vercel.json → ignoreCommand).
# Code 0 : déploiement annulé ; code 1 : déploiement lancé.
# Tout autre code fait ÉCHOUER le déploiement : ce script ne renvoie que 0 ou 1.
#
# Vercel ne clone que les 10 derniers commits : le commit du dernier déploiement
# réussi ($VERCEL_GIT_PREVIOUS_SHA) en est absent dès que plus de 10 commits
# arrivent d'un coup, et « git diff » s'arrête alors en erreur (code 128).
# Dans le doute, on construit.

# Seule main est déployée : le miroir GitHub ne reçoit aucune autre branche.
[ "$VERCEL_GIT_COMMIT_REF" = "main" ] || exit 0

previous="$VERCEL_GIT_PREVIOUS_SHA"
if [ -z "$previous" ] || ! git cat-file -e "$previous^{commit}" 2>/dev/null; then
	echo "Dernier déploiement réussi absent du clone : construction."
	exit 1
fi

if git diff --quiet "$previous" HEAD -- . ':(exclude)*.md'; then
	echo "Seuls des fichiers .md ont changé depuis $previous : déploiement ignoré."
	exit 0
fi
exit 1
