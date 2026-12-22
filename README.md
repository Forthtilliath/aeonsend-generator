# Aeon's End — Générateur de rencontres

Générateur d'expéditions et de marchés pour le jeu de société coopératif **Aeon's End**, en français, utilisable hors ligne.

**➜ [aeonsend-generator.vercel.app](https://aeonsend-generator.vercel.app)**

## Fonctionnalités

- **Campagne ou affrontement unique** : tirage d'une expédition en quatre paliers de Némésis, ou d'un seul combat.
- **Mages tirés pour chaque affrontement**, selon le nombre de joueurs, avec une fiche par mage (brèches, pouvoir, complexité).
- **Cartes du marché au visuel du jeu**, avec leur texte et l'emplacement qui les a tirées ; illustration de chaque Némésis et animations de tirage.
- **Marchés** : 9 modèles prédéfinis (Équilibré, Premium, Précision…) ou un marché personnalisé emplacement par emplacement (type de carte, coût). Chaque carte peut être retirée ou tirée à nouveau.
- **Histoire générée** entre les Némésis de la campagne.
- **Toutes les boîtes**, de la vague 1 à la vague 10, avec leur nom français et regroupées par vague : seules les cartes de vos boîtes sont tirées.
- **Réglages et expédition en cours mémorisés** (boîtes possédées, cartes bannies, marché choisi, dernier tirage avec ses relances), sur l'appareil uniquement : un rechargement de la page ne perd rien.
- **Historique des expéditions** : chaque tirage est gardé sur l'appareil avec l'issue de ses affrontements (victoire ou défaite). Une expédition passée se reprend là où elle en était, se rejoue ou se supprime.
- **Sauvegarde** de l'historique et des réglages en JSON, à exporter, partager (Android) et importer sur un autre appareil.
- **Campagne pas à pas** (chaque affrontement se révèle après la victoire du précédent) et **choix de l'équipe** quand on tire plus de mages que de joueurs.
- **Export `.txt`**, **lien de partage** (l'expédition tient dans l'adresse, sans serveur) et **vue impression** de l'expédition.
- **Options de tirage** : Xaxos : Paria (ses cartes deviennent plus fréquentes), amis et ennemis, Némésis des 5 dernières expéditions écartées.
- **Application installable (PWA)** sur mobile, utilisable hors ligne une fois chargée. Une nouvelle version est proposée par un bandeau, jamais imposée en pleine partie.

## Développement

Le projet utilise [Bun](https://bun.sh).

```bash
bun install        # dépendances
bun run dev        # serveur de développement
bun test           # tests unitaires
bun run coverage   # tests + seuil de couverture global (97 % des lignes, 90 % des fonctions)
bun run lint       # lint et format (Biome)
bun run build      # vérification des types + build de production (dist/)
bun run check      # tout avant de pousser : lint, couverture, build, contrôle du build
bun run test:e2e   # tests visuels et de bout en bout (Playwright, Chromium)
bun run observatory # après un déploiement qui touche aux en-têtes : note Mozilla Observatory (A+ attendu)
```

Tests Playwright (`e2e/`) : captures de référence de chaque écran en mobile et en ordinateur (`e2e/__screenshots__`), contrôle d'accessibilité axe, parcours complet, CSP de production et PWA hors ligne, sur le build servi par `vite preview`. La galerie des cartes (`gallery.html`, serveur de développement seulement) vérifie qu'aucune carte agrandie ne garde un texte trop long. Avant le premier lancement : `node_modules/.bin/playwright install chromium`. Après un changement visuel voulu : `bun run test:e2e --update-snapshots`.

La CI (runner Gitea du NAS) les lance à chaque PR, avec le Chromium d'Alpine de l'image du runner, et compare aux captures `-linux` (les captures locales sont `-win32`). Après un changement visuel voulu, régénérer aussi les captures Linux sur la branche, avant d'ouvrir la PR : `tea actions workflows dispatch captures-linux.yml --ref <branche>`, puis `git pull --rebase` pour récupérer le commit des captures.

### Images

Toutes les images de `src/assets` sont en **AVIF** (un tiers plus légères que les JPEG d'origine). `bun run images` convertit tout JPEG, PNG ou WebP déposé dans ces dossiers et supprime l'original ; les scripts ci-dessous le lancent eux-mêmes.

- **Némésis** : `.\scripts\nemesis-art.ps1` (PowerShell, Windows) télécharge le plateau de chaque Némésis sur le wiki ([aeonsend.wiki.gg](https://aeonsend.wiki.gg), sinon fandom), en garde l'illustration et l'enregistre dans `src/assets/nemeses/<slug du nom>.avif`. Pour une nouvelle Némésis, ajouter son nom anglais dans le tableau du script et le relancer.
- **Plateaux des mages** : déposer un scan dans `src/assets/mages/<slug du nom>.jpg` (ex. `moineau.jpg`, `qu-de-vieux-souvenirs.jpg`) puis lancer `bun run images` ; il s'affiche dans la fiche du mage. Une tuile recto verso posée sur le plateau (ex. tuile Forme de Qu) se déclare dans `MAGE_TILES` (`src/data/artwork.ts`), avec ses deux faces (AVIF) dans `src/assets/mage-tiles/` : un clic la retourne.
- **Tuiles de brèches** : `src/data/breachTiles.json` décrit les tuiles (standard I à IV et brèches spéciales) et les brèches spéciales de chaque mage. `scripts/breach-tiles.ps1` télécharge les tuiles anglaises du wiki, y superpose la traduction française et écrit les faces dans `src/assets/breaches/` (`-Only <id>` pour ne régénérer qu'une tuile). Une brèche posée sur un plateau (ex. celle du Phénix) se découpe avec `crop` (x, y, largeur, hauteur) au lieu du détourage automatique.

Versions : numéro dans `package.json`, affiché en bas de page, et changements dans [CHANGELOG.md](CHANGELOG.md).

**Avant une release**, Lighthouse à la main (rien à installer) :

1. `bun run build && bun run preview` : le build servi avec les en-têtes de production.
2. Ouvrir `http://localhost:4173` dans Chrome, **en navigation privée** (les extensions faussent les mesures).
3. Outils de développement, onglet **Lighthouse** : catégories Performance, Accessibilité, Bonnes pratiques et SEO, une fois en **Mobile** puis une fois en **Ordinateur**, mode « Navigation ».
4. Tout résultat sous 90, ou tout avertissement de console ou de CSP dans « Bonnes pratiques », est à corriger avant de publier.

La PWA (installation, hors ligne) n'a plus de catégorie dans Lighthouse : c'est le test Playwright hors ligne qui la vérifie.

**Stack** : React 19, TypeScript, Vite, Tailwind CSS 4, zod, vite-plugin-pwa.

## Sécurité et vie privée

- Aucune donnée n'est envoyée nulle part : pas de compte, pas de traceur, tout reste dans le navigateur.
- Les données relues depuis le `localStorage` sont validées par un schéma zod avant d'être utilisées. L'expédition en cours est enregistrée sous forme d'id (mages, Némésis, cartes), retrouvés dans les données du jeu : un id inconnu ou une borne dépassée la rejette en entier. Même principe pour l'historique, entrée par entrée.
- Une sauvegarde importée est vérifiée avant tout ajout (taille limitée, schéma zod de chaque expédition et de chaque réglage) : à la première anomalie, le fichier entier est refusé et rien n'est appliqué. Les réglages ne remplacent ceux de l'appareil qu'après confirmation, en une seule fois.
- Un lien de partage est traité de même : longueur bornée, décodage strict, schéma zod (id connus, bornes, emplacements du marché), puis affichage seulement si on l'accepte. Le lien ne contient que des id de cartes, de mages et de Némésis, jamais de données personnelles, et reste dans le navigateur (ancre `#`, jamais envoyée au serveur).
- Le site est servi avec une Content-Security-Policy stricte et les en-têtes de sécurité usuels (voir [`vercel.json`](vercel.json)), Trusted Types compris : le navigateur refuse toute injection de HTML ou de script construite à partir d'une chaîne.
- Dépendances auditées par `bun audit` à chaque PR. L'override `glob` de `package.json` corrige des failles de l'outillage du build (`workbox-build`, via le plugin PWA) : le garder tant que `bun audit` en signale sans lui.

## Licence

Le code est publié sous licence [MIT](LICENSE).

Projet de fan, non officiel, sans lien avec les éditeurs du jeu. _Aeon's End_, ainsi que les noms de cartes, de mages et de Némésis, sont la propriété de leurs ayants droit (Action Phase Games, Indie Boards & Cards). Les données du jeu servent uniquement à faciliter la préparation des parties. Les illustrations des Némésis proviennent des wikis communautaires du jeu et restent la propriété de leurs ayants droit.
