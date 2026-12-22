# Journal des versions

Les changements notables de l'application. Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), numérotation [SemVer](https://semver.org/lang/fr/) : le numéro affiché en bas de l'app est celui de `package.json`.

## [Non publié]

### Ajouté

- Page « Contenu des boîtes » : sur ordinateur, le détail de la boîte reste à côté de la liste quand on la fait défiler, et une boîte choisie en bas s'affiche sans remonter. Coût des cartes dans le fanion des cartes (plus de place pour le nom), cartes promo marquées d'un losange, avec sa légende.
- Fiche de Kiri et Phénix : la brèche du Phénix parmi les tuiles en plus (avec sa règle), et la mise en place du Phénix dans l'encadré du plateau.
- Page « Contenu des boîtes » : un appui sur une Némésis ouvre sa fiche (illustration, palier, difficulté, vie, histoire, lien vers le wiki, et mention quand elle peut être le boss du 5e affrontement).
- Plateaux de Forth, Lyra et Nathalia (boîte « Forth – Les Aventuriers ») dans leur fiche.
- Lien de partage : le bouton « Partager le lien » sous l'expédition ouvre le menu de partage du téléphone (ou copie le lien). Le destinataire voit la même campagne, qu'il découvre à son tour pas à pas ; un lien abîmé ou trafiqué est refusé sans rien afficher.
- Vue impression (bouton « Imprimer » ou Ctrl+P) : l'expédition seule, en noir sur blanc, sans les boutons de jeu.
- Option « Éviter les Némésis récentes » : les Némésis des 5 dernières expéditions de l'historique ne sont plus tirées, tant qu'il en reste d'autres dans les boîtes cochées.
- Avec Xaxos : Paria, les cartes réservées à Xaxos sortent 4 fois plus souvent au marché.
- Campagne pas à pas : chaque affrontement reste caché jusqu'à la victoire contre la Némésis précédente (récit et épilogue compris). L'export texte et l'historique ne dévoilent que la partie révélée.
- Mages en surnombre : un bouton « Retenir » sous chaque mage pour composer l'équipe, un mage par joueur. L'équipe est reprise dans l'export texte et l'historique.
- La sauvegarde exportée depuis l'historique contient aussi les réglages (boîtes, cartes bannies, marchés, options de tirage). À l'import, l'app propose de remplacer ceux de l'appareil. Bouton « Partager » sur Android pour l'envoyer vers Drive, une messagerie ou un e-mail.
- Historique des expéditions (icône en haut à droite) : chaque tirage y est gardé avec ses relances et l'issue de ses affrontements, à saisir sous chacun (Victoire ou Défaite). Une expédition passée se reprend là où elle en était, se rejoue (mêmes Némésis, mages et marchés, issues effacées) ou se supprime. Export et import en JSON, pour passer d'un appareil à l'autre ; un fichier invalide est refusé en entier. Changer de boîtes ou régénérer ne fait plus perdre l'expédition affichée.
- L'histoire cite l'ami et l'ennemi avant chaque affrontement, export texte compris.
- Lien « … sur le wiki » vers la page anglaise d'une carte, d'un mage, d'une Némésis, d'un ami ou d'un ennemi, et pastille « traduction maison » ou « création » dans leurs fiches. Tous les mages officiels ont leur lien.
- La carte agrandie indique sa boîte. Au survol sur ordinateur, une carte du marché affiche sa boîte, et un mage sa boîte et son pouvoir.
- Campagne de 5 affrontements (vague 9, Beyond the Breach) : après les paliers 1 à 4, un boss tiré parmi les 19 Némésis prévues pour le 5e affrontement, sans reprendre une Némésis déjà affrontée. Les règles supplémentaires de sa carte de tirage restent à appliquer à la table.
- Boîte non officielle « Forth – Les Aventuriers » (✦, après les vagues) : 3 mages inventés (Forth, Lyra, Nathalia) et 11 amis et 11 ennemis inventés. Non cochée par défaut ; cochez-la dans l'onglet Boîtes pour les tirer.
- Page « Contenu des boîtes » (icône en haut à gauche, ou lien dans l'onglet Boîtes des réglages) : nombre de mages, de Némésis et de cartes de chaque boîte, puis le détail d'une boîte, avec ce qu'il reste à saisir (plateau, départ ou cartes d'un mage, illustration d'une Némésis).

- Réglage « Cartes promo » (onglet Cartes) : les 24 cartes promo restent rangées dans la boîte de leur vague, mais ne sont tirées que si on l'active. Désactivé par défaut. La page « Contenu des boîtes » les marque et les compte à part (« 27 +1 »).
- Illustration en fond pour toutes les Némésis (41 de plus).
- Interrupteur « Amis et ennemis » dans la configuration : un ami et un ennemi tirés au hasard pour chaque affrontement, parmi les boîtes sélectionnées, affichés sous les mages et repris dans l'export texte. Désactivé par défaut.
- Les 11 amis et 11 ennemis officiels (Le Commencement, The Caverns, The Abyss, Beyond the Breach, The Surface, The Returned), rangés dans leur boîte sur la page « Contenu des boîtes » : capacité, mise en place, règle et cartes de chaque plateau. Traduction maison d'après le wiki, y compris pour Le Commencement en attendant le texte des plateaux VF ; textes des cartes de leurs paquets à venir.
- 41 Némésis manquantes, d'après le wiki : toutes les boîtes en ont désormais au moins une, sauf Secrets Enfouis, The Ruins et Tales of Old Gravehold, qui n'en contiennent pas. Noms anglais en attendant ceux de la VF.

### Corrigé

- Fulminer : « Lancer » commence un nouveau paragraphe, au lieu d'être collé à la phrase précédente.
- Page « Contenu des boîtes » : le tableau s'affiche en entier à toutes les tailles d'écran (la colonne des cartes était coupée), et le coût d'une carte promo au nom long ne déborde plus de sa case.
- Sur téléphone et tablette, la page ne glisse plus sur le côté une fois l'expédition générée.
- Le site en ligne n'était plus mis à jour depuis le 20 décembre : chaque déploiement échouait.
- Lettrine du récit (prologue, transitions, épilogue) alignée sur les deux premières lignes du texte.
- Difficulté et palier des Némésis des premières boîtes, qui ne correspondaient pas au jeu (Rage Incarnée, Reine Carapace, Maggoth…).
- Trois Némésis qui n'existent pas dans le jeu (Haze Queen, The Darkness, Doom Vortex) ne sont plus tirées.

### Modifié

- Les données du jeu sont rangées dans un fichier à part : une mise à jour du seul code se télécharge plus vite (114 Ko au lieu de 372).
- Amis et ennemis rangés en deux colonnes, les amis à gauche et les ennemis à droite (empilés sur mobile), dans la page « Contenu des boîtes » comme au tirage. Un nom trop long tient sur une ligne : il s'affiche en entier dans la fiche.
- Changement d'onglet des réglages en fondu ; l'ami et l'ennemi apparaissent en glissant, comme les mages.
- Amis et ennemis : un appui ouvre leur fiche dans une fenêtre, comme pour les mages et les cartes. Le plateau (capacité avec sa jauge de charges, mise en place, règle) et les cartes de son paquet y sont présentés comme sur la table, teintés turquoise pour un ami, braise pour un ennemi.
- Une boîte autonome (◆) reste toujours cochée : la dernière ne se décoche plus, et « Tout décocher » garde la première. Une sélection enregistrée sans boîte autonome reçoit Aeon's End.

### Sécurité

- Trusted Types imposés par la CSP : le navigateur refuse toute injection de HTML ou de script construite à partir d'une chaîne. Seule l'URL du service worker est autorisée.

## [1.0.0] - 2026-12-21

Première version numérotée. Elle reprend tout ce qui existait jusque-là.

### Fonctionnalités

- Génération d'un affrontement (palier au choix) ou d'une campagne de 4 affrontements : Némésis, mages et marché de 9 cartes, avec une histoire qui relie les affrontements.
- Marchés : modèles fournis, marché personnalisable, presets enregistrés.
- Relances de carte et réinitialisations du marché, limitées par affrontement. Retrait d'une carte. Export texte de l'expédition.
- Réglages : boîtes possédées, cartes bannies carte par carte ou par boîte.
- Fiche de mage : plateau, tuiles de brèches à retourner, capacité, complexité, main et pioche de départ, cartes propres au mage.
- Application installable (PWA), utilisable hors ligne.

### Ajouté dans cette version

- L'expédition en cours est enregistrée sur l'appareil : un rechargement de la page ne la perd plus. Elle est relue avec validation, et tout contenu altéré est rejeté.
- Une confirmation est demandée avant de remplacer une expédition par un nouveau tirage.
- Un retrait ou une relance de carte s'annule pendant 8 secondes.
- En cas d'erreur, un message s'affiche au lieu d'une page blanche, avec deux boutons : « Recharger » et « Réinitialiser les réglages ».
- Quand une nouvelle version est disponible, un bandeau le signale : la mise à jour ne recharge plus la page en pleine partie.
- Le numéro de version est affiché en bas de page.
- La page a une description et un aperçu pour les liens partagés.

### Amélioré

- Images en AVIF (−35 %), police Charter en WOFF2, JS de démarrage allégé (fenêtres chargées à la demande).
- Tests de composants, tests visuels et d'accessibilité (Playwright et axe), contrôles de sécurité en CI.
