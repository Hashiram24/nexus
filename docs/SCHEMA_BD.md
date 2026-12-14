# NEXUS — Documentation du schéma PostgreSQL

## 1. Périmètre

Le fichier `../nexus_schema.sql` décrit le modèle de données cible de la marketplace NEXUS. Il couvre les comptes, l'authentification, les rôles et permissions, le catalogue, les stocks, le panier, les commandes, les livraisons, les paiements, les notifications et l'audit métier.

Le ZIP frontend fonctionne actuellement avec `mockApi.ts`. Le schéma est donc une conception destinée au futur backend, et non la preuve d'une persistance déjà branchée aux écrans.

## 2. Relations principales

```mermaid
erDiagram
    ROLE ||--o{ UTILISATEUR : attribue
    UTILISATEUR ||--o{ IDENTITE_EXTERNE : lie
    UTILISATEUR ||--o{ REFRESH_TOKEN : possede
    ROLE ||--o{ ROLE_PERMISSION : definit
    PERMISSION ||--o{ ROLE_PERMISSION : associe
    UTILISATEUR ||--o{ UTILISATEUR_PERMISSION : recoit
    PERMISSION ||--o{ UTILISATEUR_PERMISSION : accorde
    CATEGORIE ||--o{ PRODUIT : classe
    UTILISATEUR ||--o| PANIER : possede
    PANIER ||--o{ LIGNE_PANIER : contient
    PRODUIT ||--o{ LIGNE_PANIER : ajoute
    UTILISATEUR ||--o{ COMMANDE : client_ou_vendeur
    COMMANDE ||--o{ LIGNE_COMMANDE : detaille
    PRODUIT ||--o{ LIGNE_COMMANDE : concerne
    COMMANDE ||--o{ PAIEMENT : regle
    COMMANDE ||--o{ HISTORIQUE_STATUT : historise
    COMMANDE ||--o| LIVRAISON : suit
    PRODUIT ||--o{ MOUVEMENT_STOCK : enregistre
    COMMANDE ||--o{ MOUVEMENT_STOCK : motive
    UTILISATEUR ||--o{ NOTIFICATION : recoit
    UTILISATEUR ||--o{ JOURNAL_AUDIT : declenche
```

La relation `UTILISATEUR`–`COMMANDE` est portée par deux clés étrangères distinctes dans `commande` : `id_client` et `id_vendeur`. Le canal détermine laquelle doit être renseignée.

## 3. Détail des tables

### Authentification et autorisations

| Table | Responsabilité |
|---|---|
| `role` | Catalogue des quatre rôles : client, personnel, administrateur et super administrateur |
| `utilisateur` | Identité, email, hash du mot de passe, statut et rôle |
| `identite_externe` | Association d'un compte local avec un fournisseur externe, actuellement Google |
| `refresh_token` | Sessions de renouvellement ; seul le hash du token est conservé |
| `permission` | Catalogue des droits fins par module |
| `role_permission` | Permissions par défaut associées à un rôle |
| `utilisateur_permission` | Permissions complémentaires attribuées à un utilisateur |

Le rôle définit la catégorie générale du compte. Les permissions permettent d'accorder ou de refuser des opérations plus précises sans transformer un compte Personnel en Administrateur.

### Catalogue et stock

| Table / vue | Responsabilité |
|---|---|
| `categorie` | Classement des produits |
| `produit` | Informations produit, prix, stock physique, stock réservé et seuil d'alerte |
| `v_produit_stock` | Vue calculant le stock disponible et l'état du stock |
| `mouvement_stock` | Historique des entrées, réservations, libérations, sorties et ajustements |

Formule métier :

`stock_disponible = stock_physique - stock_reserve`

Le modèle prévoit qu'une commande confirmée réserve le stock. La quantité physique est diminuée lors de l'expédition ; une annulation ou une expiration libère la réservation.

### Panier et commandes

| Table | Responsabilité |
|---|---|
| `panier` | Un panier actif par utilisateur |
| `ligne_panier` | Produits et quantités du panier |
| `commande` | Référence, canal, statut, montant, client ou vendeur |
| `ligne_commande` | Produits, quantités et prix unitaires figés au moment de la commande |
| `historique_statut` | Historique des changements de statut |
| `livraison` | Dates d'expédition et de livraison, confirmation de réception |
| `paiement` | Tentatives de paiement et résultat retourné par le prestataire |

Une commande en ligne doit avoir un client. Une vente présentielle doit avoir un vendeur. Le client peut être absent pour une vente au comptoir à un client de passage.

### Suivi et traçabilité

| Table | Responsabilité |
|---|---|
| `notification` | Messages destinés à un utilisateur |
| `journal_audit` | Auteur, rôle au moment de l'action, date, module, cible, anciennes/nouvelles valeurs et résultat |

## 4. Contraintes et règles importantes

- Les emails sont uniques sans distinction de casse grâce à un index sur `lower(email)`.
- Un compte local doit posséder un hash de mot de passe ; un compte Google peut ne pas en avoir.
- Les quantités de panier et de commande doivent être strictement positives.
- Les prix et montants ne peuvent pas être négatifs.
- Le stock réservé ne peut pas dépasser le stock physique.
- Les lignes de panier sont uniques par couple panier/produit.
- Les lignes de commande sont uniques par couple commande/produit.
- Les références de commande et identifiants de transaction sont uniques.
- Les méthodes et statuts de paiement sont contrôlés par des contraintes `CHECK`.
- Les tokens de renouvellement sont stockés sous forme de hash.

## 5. Cycle de commande et stock

1. Le client prépare son panier.
2. Le backend vérifie le stock disponible dans une transaction.
3. À la confirmation, le backend réserve les quantités et crée les mouvements de stock correspondants.
4. Le paiement est initié et son résultat doit être vérifié côté serveur.
5. À l'expédition, le stock physique est diminué et la réservation correspondante est libérée.
6. À la livraison, le statut et les dates de livraison sont enregistrés.
7. En cas d'annulation ou d'expiration avant finalisation, la réservation doit être libérée.

Les opérations concurrentes doivent être protégées par des transactions et un mécanisme de verrouillage ou de contrôle de version pour éviter les ventes supérieures au stock disponible.

## 6. Exécution en environnement de développement

Prérequis : PostgreSQL 14 ou supérieur.

Créer une base de test vide, puis exécuter le fichier `nexus_schema.sql` avec un outil PostgreSQL (psql, pgAdmin ou DBeaver).

Exemple avec `psql` :

```bash
psql -U postgres -d nexus_dev -f nexus_schema.sql
```

**Avertissement :** le script contient des `DROP TABLE ... CASCADE` et `DROP VIEW`. Il efface les objets portant ces noms dans la base ciblée. Ne l'exécuter que sur une base de développement dont les données peuvent être supprimées.

Pour une application déployée, remplacer ce script de reconstruction par des migrations versionnées, avec sauvegarde et stratégie de retour arrière.

## 7. Étapes nécessaires avant la mise en production

- Implémenter les entités et migrations backend correspondant au schéma.
- Ajouter les transactions métier pour panier, commande, paiement et stock.
- Contrôler les rôles et permissions côté serveur.
- Vérifier les webhooks de paiement et leur signature.
- Ajouter des tests d'intégration et des tests de concurrence sur les réservations de stock.
- Définir les règles de conservation et d'accès au journal d'audit.
