# Nexus — Frontend Administrateur

Version frontend-only de démonstration. Aucun backend n'est embarqué dans ce ZIP. Les tableaux, filtres, permissions et actions présentés sont des simulations UI destinées à préparer l'intégration API.

## Logique métier
L'Admin gère les opérations métier : commandes, paiements, produits, comptes métier et traçabilité. Le menu « Utilisateurs » est remplacé par « Comptes & privilèges ». L'Admin peut bloquer/débloquer un Personnel ou un client et attribuer des permissions à un Personnel. Il ne transforme pas un Personnel lambda en Admin. La traçabilité est un journal métier consultable par l'Admin.

## Règle de stock validée
Option B : réservation du stock à la commande confirmée, puis décrémentation définitive du stock physique lors de l'expédition. Le modèle métier distingue **stock physique**, **stock réservé** et **stock disponible = physique - réservé**. Une réservation doit expirer si le paiement n'est pas finalisé selon la durée définie par le backend. Les opérations concurrentes doivent être protégées par une transaction/contrainte de concurrence afin d'éviter de vendre plus que le stock disponible.

## Permissions
Le rôle et les permissions sont séparés. Un Personnel ne devient pas Admin. Un Personnel comptable peut recevoir `DASHBOARD_FINANCE_VIEW` sans obtenir le rôle Admin. Le frontend masque les menus/boutons selon les permissions, mais le backend devra aussi refuser les requêtes non autorisées.

## Traçabilité
Les opérations métier importantes doivent produire un journal : qui, rôle, date/heure, action, module, cible, ancienne valeur, nouvelle valeur, résultat. Dans cette version, le journal est simulé côté frontend. L'Admin est le lecteur du journal métier. Le Super Admin conserve les logs techniques et le monitoring.

## Responsive
Le menu latéral devient un drawer via le bouton ☰ sur mobile. Les tableaux importants passent en cartes sur petits écrans. Les formulaires et statistiques se réorganisent en une ou deux colonnes selon la largeur.

## Lancement
```bash
npm install
npm run dev
```
Build de contrôle : `npm run build`.
