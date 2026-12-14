# NEXUS — Marketplace multi-rôles

NEXUS est un projet de marketplace dont cette archive présente un **aperçu frontend** réalisé avec React et TypeScript. Le dépôt regroupe quatre interfaces correspondant aux rôles de l'application et un schéma relationnel PostgreSQL destiné à guider l'intégration future du backend.

> **Périmètre important :** les interfaces de cette archive utilisent `mockApi.ts` et des données de démonstration. Aucun backend Spring Boot/API métier opérationnel n'est inclus dans cette archive. Le schéma SQL représente le modèle de données prévu ; il ne signifie pas que les opérations sont déjà persistées par un serveur.

## Espaces de l'application

| Espace | Dossier | Fonctionnalités présentées |
|---|---|---|
| Client | `nexus-frontend-client/` | Accueil, catalogue, détail produit, panier, paiement/commande, suivi et profil |
| Personnel | `nexus-frontend-personnel/` | Tableau de bord, ventes, commandes, stock, produits et paramètres |
| Administrateur | `nexus-frontend-admin/` | Tableau de bord, produits, commandes, paiements, comptes, audit et paramètres |
| Super administrateur | `nexus-frontend-super-administrateur/` | Monitoring, santé, journaux, paramètres et notifications |

## Technologies

- React 18 et TypeScript 5.
- Vite 5.
- React Router.
- Tailwind CSS.
- Zustand pour l'état côté interface.
- Axios pour préparer les appels HTTP.
- PostgreSQL pour le modèle de données proposé.

## Structure

```text
Nexus/
├── nexus-frontend-client/
├── nexus-frontend-personnel/
├── nexus-frontend-admin/
├── nexus-frontend-super-administrateur/
├── nexus_schema.sql
├── docs/
│   └── SCHEMA_BD.md
└── README.md
```

Chaque espace frontend est une application Vite autonome. Les quatre dossiers ont leur propre `package.json`, leurs pages, leur routeur, leurs types et leur client API.

## Démarrer une interface

Prérequis : Node.js récent et npm.

Dans un terminal, choisir un espace puis lancer :

```powershell
cd nexus-frontend-client
npm install
Copy-Item .env.example .env
npm run dev
```

Pour les autres interfaces, remplacer le dossier par `nexus-frontend-personnel`, `nexus-frontend-admin` ou `nexus-frontend-super-administrateur`.

Chaque application utilise par défaut le mode démonstration (`VITE_FRONTEND_DEMO=true`). Le fichier `src/api/mockApi.ts` renvoie des données locales simulées. Le client Axios réel est préparé pour une future API, mais basculer `VITE_FRONTEND_DEMO=false` sans backend disponible provoquera des erreurs de requêtes.

Pour lancer plusieurs espaces en même temps, utiliser des ports Vite différents, par exemple :

```powershell
npm run dev -- --port 5173
npm run dev -- --port 5174
npm run dev -- --port 5175
npm run dev -- --port 5176
```

Exécuter chaque commande dans le dossier de l'application correspondante.

## Vérifications disponibles

Chaque application définit les scripts suivants :

```bash
npm run build
npm run lint
npm run typecheck
```

Ces commandes permettent respectivement de construire l'application, d'analyser le code avec ESLint et de vérifier les types TypeScript.

## Modèle PostgreSQL

Le fichier `nexus_schema.sql` définit le schéma relationnel PostgreSQL :

- Authentification : `role`, `utilisateur`, `identite_externe`, `refresh_token`.
- Autorisations : `permission`, `role_permission`, `utilisateur_permission`.
- Catalogue : `categorie`, `produit` et vue `v_produit_stock`.
- Panier : `panier`, `ligne_panier`.
- Cycle de vente : `commande`, `ligne_commande`, `historique_statut`, `livraison`, `paiement`.
- Stock : `mouvement_stock`.
- Suivi : `notification`, `journal_audit`.

Le modèle distingue le stock physique, le stock réservé et le stock disponible. La règle métier documentée prévoit la réservation à la confirmation de commande, puis la sortie physique lors de l'expédition.

### Attention avant exécution du SQL

`nexus_schema.sql` est un script de reconstruction : il commence par supprimer les tables et la vue existantes avant de les recréer. **Ne l'exécutez jamais sur une base contenant des données à conserver.** Utilisez une base locale de test ou une base vide. Pour un environnement réel, prévoir des migrations versionnées et testées.

Voir [`docs/SCHEMA_BD.md`](docs/SCHEMA_BD.md) pour les relations, les responsabilités des tables et les règles métier.

## Sécurité et limites

- Les contrôles de routes et de menus côté frontend améliorent l'expérience, mais ne remplacent pas les contrôles d'autorisation du backend.
- Les rôles et permissions doivent être vérifiés côté serveur à chaque opération sensible.
- Les données de démonstration ne sont pas des données réelles.
- Les paiements doivent être confirmés par le serveur à partir du retour vérifié du prestataire, jamais uniquement par l'interface.
- Les secrets et fichiers `.env` locaux ne doivent pas être publiés. Les fichiers `.env.example` servent de modèles sans secrets.

## Présentation du projet

Ce dépôt permet de visualiser les parcours et les interfaces des quatre profils, ainsi que le modèle PostgreSQL envisagé. Il constitue une base de démonstration frontend et de préparation à l'intégration backend.
