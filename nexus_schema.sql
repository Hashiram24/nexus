-- NEXUS Marketplace — Définitions des tables uniquement (PostgreSQL 14+)
-- Extrait de nexus_schema.sql : CREATE TABLE et contraintes intégrées seulement.
-- Les index indépendants, vues, commentaires, données initiales et commandes DROP sont exclus.
-- Exécuter sur une base vide. Les tables doivent être créées dans cet ordre pour respecter les clés étrangères.

CREATE TABLE role (
    id_role   SMALLINT     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code      VARCHAR(30)  NOT NULL UNIQUE
              CHECK (code IN ('ROLE_USER','ROLE_PERSONNEL','ROLE_ADMIN','ROLE_SUPER_ADMIN')),
    libelle   VARCHAR(80)  NOT NULL
);

CREATE TABLE utilisateur (
    id_utilisateur     BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom                VARCHAR(80)   NOT NULL,
    prenom             VARCHAR(80)   NOT NULL,
    email              VARCHAR(255)  NOT NULL,
    email_verifie      BOOLEAN       NOT NULL DEFAULT FALSE,
    telephone          VARCHAR(30),
    mot_de_passe_hash  VARCHAR(255),
    photo_url          VARCHAR(500),
    methode_inscription VARCHAR(10)  NOT NULL DEFAULT 'LOCAL'
                       CHECK (methode_inscription IN ('LOCAL','GOOGLE')),
    statut_compte      VARCHAR(12)   NOT NULL DEFAULT 'EN_ATTENTE'
                       CHECK (statut_compte IN ('EN_ATTENTE','ACTIF','BLOQUE')),
    id_role            SMALLINT      NOT NULL REFERENCES role(id_role),
    date_creation      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    derniere_connexion TIMESTAMPTZ,
    -- Un compte LOCAL doit avoir un mot de passe. Un compte GOOGLE peut ne pas en avoir.
    CONSTRAINT ck_utilisateur_mdp_local
        CHECK (methode_inscription = 'GOOGLE' OR mot_de_passe_hash IS NOT NULL)
);

CREATE TABLE identite_externe (
    id_identite        BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_utilisateur     BIGINT       NOT NULL REFERENCES utilisateur(id_utilisateur) ON DELETE CASCADE,
    fournisseur        VARCHAR(20)  NOT NULL DEFAULT 'GOOGLE'
                       CHECK (fournisseur IN ('GOOGLE')),
    sub_externe        VARCHAR(255) NOT NULL,
    email_fournisseur  VARCHAR(255),
    date_liaison       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    derniere_connexion TIMESTAMPTZ,
    CONSTRAINT ux_identite_fournisseur_sub UNIQUE (fournisseur, sub_externe),
    CONSTRAINT ux_identite_user_fournisseur UNIQUE (id_utilisateur, fournisseur)
);

CREATE TABLE refresh_token (
    id_token        BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_utilisateur  BIGINT       NOT NULL REFERENCES utilisateur(id_utilisateur) ON DELETE CASCADE,
    token_hash      VARCHAR(255) NOT NULL UNIQUE,
    cree_le         TIMESTAMPTZ  NOT NULL DEFAULT now(),
    expire_le       TIMESTAMPTZ  NOT NULL,
    revoque         BOOLEAN      NOT NULL DEFAULT FALSE,
    CHECK (expire_le > cree_le)
);

CREATE TABLE permission (
    id_permission  SMALLINT     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code           VARCHAR(40)  NOT NULL UNIQUE,
    module         VARCHAR(30)  NOT NULL,
    libelle        VARCHAR(120) NOT NULL
);

CREATE TABLE role_permission (
    id_role        SMALLINT NOT NULL REFERENCES role(id_role)             ON DELETE CASCADE,
    id_permission  SMALLINT NOT NULL REFERENCES permission(id_permission) ON DELETE CASCADE,
    PRIMARY KEY (id_role, id_permission)
);

CREATE TABLE utilisateur_permission (
    id_utilisateur         BIGINT      NOT NULL REFERENCES utilisateur(id_utilisateur) ON DELETE CASCADE,
    id_permission          SMALLINT    NOT NULL REFERENCES permission(id_permission)   ON DELETE CASCADE,
    id_admin_attributeur   BIGINT      REFERENCES utilisateur(id_utilisateur) ON DELETE SET NULL,
    date_attribution       TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (id_utilisateur, id_permission)
);

CREATE TABLE categorie (
    id_categorie  INT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom           VARCHAR(100) NOT NULL UNIQUE,
    description   VARCHAR(500)
);

CREATE TABLE produit (
    id_produit      BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom             VARCHAR(150)  NOT NULL,
    description     TEXT,
    prix_unitaire   NUMERIC(14,2) NOT NULL CHECK (prix_unitaire >= 0),
    stock_physique  INT           NOT NULL DEFAULT 0 CHECK (stock_physique >= 0),
    stock_reserve   INT           NOT NULL DEFAULT 0 CHECK (stock_reserve  >= 0),
    seuil_alerte    INT           NOT NULL DEFAULT 5 CHECK (seuil_alerte   >= 0),
    image_url       VARCHAR(500),
    actif           BOOLEAN       NOT NULL DEFAULT TRUE,
    id_categorie    INT           NOT NULL REFERENCES categorie(id_categorie),
    date_creation   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CONSTRAINT ck_produit_reserve_le_physique CHECK (stock_reserve <= stock_physique)
);

CREATE TABLE panier (
    id_panier       BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_utilisateur  BIGINT      NOT NULL UNIQUE REFERENCES utilisateur(id_utilisateur) ON DELETE CASCADE,
    date_creation   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ligne_panier (
    id_panier   BIGINT NOT NULL REFERENCES panier(id_panier)   ON DELETE CASCADE,
    id_produit  BIGINT NOT NULL REFERENCES produit(id_produit) ON DELETE CASCADE,
    quantite    INT    NOT NULL CHECK (quantite > 0),
    PRIMARY KEY (id_panier, id_produit)
);

CREATE TABLE commande (
    id_commande           BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reference             VARCHAR(30)   NOT NULL UNIQUE,
    date_commande         TIMESTAMPTZ   NOT NULL DEFAULT now(),
    statut                VARCHAR(20)   NOT NULL DEFAULT 'CONFIRMEE'
                          CHECK (statut IN ('CONFIRMEE','EN_PREPARATION','EXPEDIEE','LIVREE','ANNULEE')),
    canal                 VARCHAR(12)   NOT NULL DEFAULT 'EN_LIGNE'
                          CHECK (canal IN ('EN_LIGNE','PRESENTIEL')),
    montant_total         NUMERIC(14,2) NOT NULL CHECK (montant_total >= 0),
    adresse_livraison     VARCHAR(500),
    reservation_expire_le TIMESTAMPTZ,
    id_client             BIGINT REFERENCES utilisateur(id_utilisateur),
    id_vendeur            BIGINT REFERENCES utilisateur(id_utilisateur),
    -- En ligne : client obligatoire. Présentiel : vendeur obligatoire (client de passage possible).
    CONSTRAINT ck_commande_acteurs CHECK (
        (canal = 'EN_LIGNE'   AND id_client IS NOT NULL) OR
        (canal = 'PRESENTIEL' AND id_vendeur IS NOT NULL)
    )
);

CREATE TABLE ligne_commande (
    id_commande   BIGINT        NOT NULL REFERENCES commande(id_commande) ON DELETE CASCADE,
    id_produit    BIGINT        NOT NULL REFERENCES produit(id_produit),
    quantite      INT           NOT NULL CHECK (quantite > 0),
    prix_unitaire NUMERIC(14,2) NOT NULL CHECK (prix_unitaire >= 0),
    PRIMARY KEY (id_commande, id_produit)
);

CREATE TABLE historique_statut (
    id_historique     BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_commande       BIGINT      NOT NULL REFERENCES commande(id_commande) ON DELETE CASCADE,
    ancien_statut     VARCHAR(20),
    nouveau_statut    VARCHAR(20) NOT NULL,
    date_changement   TIMESTAMPTZ NOT NULL DEFAULT now(),
    id_auteur         BIGINT      REFERENCES utilisateur(id_utilisateur) ON DELETE SET NULL
);

CREATE TABLE livraison (
    id_commande                   BIGINT      PRIMARY KEY REFERENCES commande(id_commande) ON DELETE CASCADE,
    expediee_le                   TIMESTAMPTZ,
    livree_le                     TIMESTAMPTZ,
    id_personnel_confirmateur     BIGINT      REFERENCES utilisateur(id_utilisateur) ON DELETE SET NULL,
    recue_confirmee_client_le     TIMESTAMPTZ,
    CHECK (livree_le IS NULL OR expediee_le IS NULL OR livree_le >= expediee_le)
);

CREATE TABLE paiement (
    id_paiement     BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_commande     BIGINT        NOT NULL REFERENCES commande(id_commande),
    montant         NUMERIC(14,2) NOT NULL CHECK (montant >= 0),
    methode         VARCHAR(15)   NOT NULL
                    CHECK (methode IN ('STRIPE','CINETPAY','CARTE_POS','ESPECES','MOBILE_MONEY')),
    statut          VARCHAR(12)   NOT NULL DEFAULT 'EN_ATTENTE'
                    CHECK (statut IN ('EN_ATTENTE','REUSSI','ECHOUE','REMBOURSE')),
    transaction_id  VARCHAR(120)  UNIQUE,
    date_paiement   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE mouvement_stock (
    id_mouvement     BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_produit       BIGINT       NOT NULL REFERENCES produit(id_produit),
    type_mouvement   VARCHAR(15)  NOT NULL
                     CHECK (type_mouvement IN ('ENTREE','RESERVATION','LIBERATION','SORTIE','AJUSTEMENT')),
    quantite         INT          NOT NULL CHECK (quantite <> 0),
    date_mouvement   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    motif            VARCHAR(255),
    id_auteur        BIGINT       REFERENCES utilisateur(id_utilisateur) ON DELETE SET NULL,
    id_commande      BIGINT       REFERENCES commande(id_commande) ON DELETE SET NULL
);

CREATE TABLE notification (
    id_notification  BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_utilisateur   BIGINT       NOT NULL REFERENCES utilisateur(id_utilisateur) ON DELETE CASCADE,
    titre            VARCHAR(150) NOT NULL,
    message          TEXT         NOT NULL,
    type             VARCHAR(15)  NOT NULL DEFAULT 'system'
                     CHECK (type IN ('order','payment','stock','promo','system')),
    lu               BOOLEAN      NOT NULL DEFAULT FALSE,
    date_creation    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE journal_audit (
    id_audit         BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_utilisateur   BIGINT       REFERENCES utilisateur(id_utilisateur) ON DELETE SET NULL,
    role_au_moment   VARCHAR(30),
    date_action      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    action           VARCHAR(150) NOT NULL,
    module           VARCHAR(30)  NOT NULL,
    cible            VARCHAR(150),
    ancienne_valeur  TEXT,
    nouvelle_valeur  TEXT,
    resultat         VARCHAR(10)  NOT NULL DEFAULT 'SUCCES'
                     CHECK (resultat IN ('SUCCES','REFUSE','ECHEC'))
);
