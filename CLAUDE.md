# Atelier conception BT — consignes pour Claude

Appli pédagogique (PWA) publiée par GitHub Pages depuis `main`, dossier racine :
https://axiomatics-control.github.io/atelier-conception-bt/
Propriétaire : Ahmeth (AXIOMATICS CONTROL). Langue de l'interface et des échanges : français.

Les fichiers de ce dépôt sont générés : ne pas les modifier à la main. Ils sont construits par
`build_pwa.py` puis publiés par `publier.py` (dossier /home/claude/pwa de la session qui a créé
l'appli), à partir de la source de l'Atelier (/home/claude/atelier), qui sert aussi à l'artifact
claude.ai « Atelier conception BT » (slug 9b5ff82a-02d6-44b8-b983-8c4959bd1c12) et à l'exe Windows.

## Même domaine que deux autres applis

« Le PID démystifié » (/pid-demystifie/) et « La gestion de projet démystifiée »
(/gestion-projet-demystifiee/) sont publiées sur le même domaine axiomatics-control.github.io :
elles partagent le stockage du navigateur (caches, localStorage, IndexedDB).
- L'`id` du manifeste doit rester `/atelier-conception-bt/`. Jamais `./` : Chrome et Edge le
  résolvent à la racine du domaine, ce qui donne le même identifiant que les autres applis et fait
  remplacer une appli par l'autre à l'installation.
- Le service worker ne supprime que les caches `atelier-*` (PID : `pid-*`, gestion de projet : `gpd-*`).
- Toutes les clés localStorage et la base IndexedDB commencent par `atelierbt` (PID : `pid-…`,
  gestion de projet : `gpd-…`). Seule exception : la clé `loglevel` d'une bibliothèque.

## Mises à jour

Chaque publication porte un numéro (X.Y ou X.Y.Z) et des notes en français dans `versions.json`
(intégré à index.html). Les appareils téléchargent la nouvelle version en arrière-plan (seuls les
fichiers dont l'empreinte SHA-256 a changé) puis proposent « Mettre à jour ». Sans nouveau numéro,
pas de bandeau : toujours incrémenter la version.
