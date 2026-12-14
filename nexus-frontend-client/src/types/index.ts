// ─── Roles ────────────────────────────────────────────────────────────────────
export type Role = 'ROLE_USER' | 'ROLE_PERSONNEL' | 'ROLE_ADMIN' | 'ROLE_SUPER_ADMIN';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  role: Role;
  actif: boolean;
  bloque: boolean;
  dateCreation: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number; // seconds
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;       // page courante (0-indexed)
  size: number;
  first: boolean;
  last: boolean;
}

export interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

// ─── Produit ──────────────────────────────────────────────────────────────────
export interface Categorie {
  id: number;
  nom: string;
  description?: string;
}

export interface Produit {
  id: number;
  nom: string;
  description: string;
  prix: number;
  stock: number;
  imageUrl?: string;
  actif: boolean;
  categorie: Categorie;
}

export interface ProduitCreateRequest {
  nom: string;
  description: string;
  prix: number;
  stock: number;
  imageUrl?: string;
  idCategorie: number;
}

// ─── Panier ───────────────────────────────────────────────────────────────────
export interface PanierItem {
  id: number;
  produit: Produit;
  quantite: number;
}

export interface Panier {
  id: number;
  items: PanierItem[];
  dateCreation: string;
}

// ─── Commande ─────────────────────────────────────────────────────────────────
export type StatutCommande =
  | 'CONFIRMEE'
  | 'EN_PREPARATION'
  | 'EXPEDIEE'
  | 'LIVREE'
  | 'ANNULEE';

export interface CommandeDetail {
  id: number;
  produit: Produit;
  quantite: number;
  prixUnitaire: number;
}

export interface Commande {
  id: number;
  reference: string;
  dateCommande: string;
  montantTotal: number;
  statut: StatutCommande;
  details: CommandeDetail[];
  utilisateur?: User;
}

export interface CommandeCreateRequest {
  adresseLivraison: string;
  methodePaiement: 'STRIPE' | 'CINETPAY';
}

// ─── Paiement ─────────────────────────────────────────────────────────────────
export type StatutPaiement = 'EN_ATTENTE' | 'REUSSI' | 'ECHOUE' | 'REMBOURSE';
export type MethodePaiement = 'STRIPE' | 'CINETPAY';

export interface Paiement {
  id: number;
  montant: number;
  methode: MethodePaiement;
  statut: StatutPaiement;
  transactionId?: string;
  datePaiement: string;
  commande: Commande;
}

// ─── Notification ─────────────────────────────────────────────────────────────
export interface Notification {
  id: number;
  titre: string;
  message: string;
  lu: boolean;
  dateCreation: string;
  dateEnvoi?: string;
  type: 'order' | 'payment' | 'stock' | 'promo' | 'system' | 'INFO' | 'WARNING' | 'COMMANDE' | 'INSCRIPTION';
}

// ─── API Response wrapper ──────────────────────────────────────────────────────
export interface ApiError {
  message: string;
  status: number;
  timestamp: string;
  errors?: Record<string, string>;
}
