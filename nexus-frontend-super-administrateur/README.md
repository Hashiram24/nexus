# Nexus — Frontend Super Administrateur

Interface frontend autonome dérivée du projet Nexus original. Ce livrable est limité au frontend; les opérations utilisent les données fictives et l'API simulée déjà présentes. Aucun backend ou stockage distant n'est requis.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrir l'URL locale indiquée par Vite. L'accueil redirige vers `/superadmin/monitoring`. La connexion et l'inscription sont des écrans de démonstration; aucune authentification réelle n'est assurée.

## Rôle de démonstration

`ROLE_SUPER_ADMIN`

## Validation et limites

Les pages principales propres à ce rôle sont exposées par le routeur. Les sources communes et certains écrans d'autres rôles sont conservés dans `src/pages` pour préserver les dépendances et faciliter l'intégration ultérieure. Les routes non prévues redirigent vers l'accueil du rôle. Les contrôles d'accès frontend ne constituent pas une sécurité: les autorisations devront être validées par le backend lors de son intégration.

Le projet conserve React, TypeScript, Vite, Tailwind CSS, Zustand et les composants/styles du ZIP de référence.
