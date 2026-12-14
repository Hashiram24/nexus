import type { Categorie, Commande, Notification, Paiement, Panier, Produit, User } from '@/types';

const img = (id: string) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

const categories: Categorie[] = [
  { id: 1, nom: 'Informatique', description: 'Ordinateurs, écrans et accessoires' },
  { id: 2, nom: 'Réseau', description: 'Réseaux et infrastructure' },
  { id: 3, nom: 'Bureautique', description: 'Équipements pour le bureau' },
  { id: 4, nom: 'Sécurité', description: 'Protection et surveillance' },
  { id: 5, nom: 'Cloud & SaaS', description: 'Solutions cloud et licences' },
  { id: 6, nom: 'Mobilité', description: 'Téléphones et équipements mobiles' },
];

const products: Produit[] = [
  { id: 1, nom: 'MacBook Pro 14', description: 'Ordinateur professionnel haute performance avec écran Liquid Retina.', prix: 2199, stock: 14, imageUrl: img('1517336714739-489689fd1ca8'), actif: true, categorie: categories[0] },
  { id: 2, nom: 'Écran UltraWide 34', description: 'Moniteur immersif pour la productivité et la création.', prix: 649, stock: 22, imageUrl: img('1527443224154-c4a3942d3acf'), actif: true, categorie: categories[0] },
  { id: 3, nom: 'Routeur Business Pro', description: 'Routeur sécurisé pour réseaux professionnels.', prix: 289, stock: 31, imageUrl: img('1558494949-ef010cbdcc31'), actif: true, categorie: categories[1] },
  { id: 4, nom: 'Switch 24 ports', description: 'Switch Gigabit administrable pour PME.', prix: 399, stock: 18, imageUrl: img('1558494949-ef010cbdcc31'), actif: true, categorie: categories[1] },
  { id: 5, nom: 'Station de travail Pro', description: 'Poste fixe puissant pour les applications professionnelles.', prix: 1890, stock: 8, imageUrl: img('1496181133206-80ce9b88a853'), actif: true, categorie: categories[0] },
  { id: 6, nom: 'Casque Teams Premium', description: 'Casque professionnel avec réduction de bruit.', prix: 179, stock: 46, imageUrl: img('1505740420928-5e560c06d30e'), actif: true, categorie: categories[2] },
  { id: 7, nom: 'Caméra IP 4K', description: 'Caméra de surveillance intelligente 4K.', prix: 229, stock: 27, imageUrl: img('1563298723-dcfebaa392e3'), actif: true, categorie: categories[3] },
  { id: 8, nom: 'Licence Cloud Business', description: 'Abonnement cloud pour équipes et entreprises.', prix: 299, stock: 999, imageUrl: img('1451187580459-43490279c0fa'), actif: true, categorie: categories[4] },
  { id: 9, nom: 'Tablette Enterprise 11', description: 'Tablette légère pour les équipes mobiles.', prix: 599, stock: 19, imageUrl: img('1544244015-0df4b3ffc6b0'), actif: true, categorie: categories[5] },
  { id: 10, nom: 'Imprimante Laser Pro', description: 'Imprimante rapide pour environnement professionnel.', prix: 329, stock: 11, imageUrl: img('1517841905240-472988babdf9'), actif: true, categorie: categories[2] },
  { id: 11, nom: 'Firewall Secure X', description: 'Pare-feu nouvelle génération pour PME.', prix: 899, stock: 7, imageUrl: img('1558494949-ef010cbdcc31'), actif: true, categorie: categories[3] },
  { id: 12, nom: 'Dock USB-C Pro', description: 'Station d’accueil polyvalente pour postes modernes.', prix: 149, stock: 54, imageUrl: img('1588872657578-7efd1f1555ed'), actif: true, categorie: categories[0] },
];

const demoUser: User = {
  id: 101,
  nom: 'Martin',
  prenom: 'Alex',
  email: 'demo@nexusmarket.local',
  telephone: '+237 690 00 00 00',
  role: 'ROLE_SUPER_ADMIN',
  actif: true,
  bloque: false,
  dateCreation: '2026-01-15T09:00:00',
};

const users: User[] = [
  demoUser,
  { id: 102, nom: 'Bernard', prenom: 'Sophie', email: 'sophie@nexusmarket.local', telephone: '+237 691 11 22 33', role: 'ROLE_USER', actif: true, bloque: false, dateCreation: '2026-03-10T10:20:00' },
  { id: 103, nom: 'Kamga', prenom: 'Paul', email: 'paul@nexusmarket.local', telephone: '+237 692 44 55 66', role: 'ROLE_PERSONNEL', actif: true, bloque: false, dateCreation: '2026-02-20T12:30:00' },
  { id: 104, nom: 'Dubois', prenom: 'Emma', email: 'emma@nexusmarket.local', role: 'ROLE_ADMIN', actif: true, bloque: false, dateCreation: '2026-04-01T08:00:00' },
  { id: 105, nom: 'Lee', prenom: 'Michael', email: 'michael@nexusmarket.local', role: 'ROLE_USER', actif: false, bloque: true, dateCreation: '2026-05-11T16:45:00' },
];

const orders: Commande[] = Array.from({ length: 8 }, (_, i) => {
  const product = products[i % products.length];
  const quantity = (i % 3) + 1;
  const statuses: Commande['statut'][] = ['LIVREE', 'EXPEDIEE', 'EN_PREPARATION', 'CONFIRMEE', 'LIVREE', 'EXPEDIEE', 'LIVREE', 'CONFIRMEE'];
  return {
    id: 500 + i,
    reference: `NEX-${2026001 + i}`,
    dateCommande: new Date(Date.now() - i * 86400000 * 3).toISOString(),
    montantTotal: product.prix * quantity,
    statut: statuses[i],
    details: [{ id: 800 + i, produit: product, quantite: quantity, prixUnitaire: product.prix }],
    utilisateur: users[(i % (users.length - 1)) + 1],
  };
});

const notifications: Notification[] = [
  { id: 1, titre: 'Commande expédiée', message: 'Votre commande NEX-2026002 est en route.', lu: false, dateCreation: new Date(Date.now() - 3600000).toISOString(), type: 'order' },
  { id: 2, titre: 'Promotion', message: 'Une sélection de produits bénéficie actuellement de remises.', lu: false, dateCreation: new Date(Date.now() - 86400000).toISOString(), type: 'promo' },
  { id: 3, titre: 'Paiement confirmé', message: 'Le paiement de votre dernière commande a été confirmé.', lu: true, dateCreation: new Date(Date.now() - 172800000).toISOString(), type: 'payment' },
  { id: 4, titre: 'Bienvenue', message: 'Bienvenue sur l’aperçu frontend de NexusMarket.', lu: true, dateCreation: new Date(Date.now() - 259200000).toISOString(), type: 'system' },
];

let cart: Panier = { id: 1, items: [], dateCreation: new Date().toISOString() };
let nextProductId = 100;

const page = <T,>(content: T[], p = 0, size = 20) => {
  const start = p * size;
  const slice = content.slice(start, start + size);
  return { content: slice, totalElements: content.length, totalPages: Math.max(1, Math.ceil(content.length / size)), number: p, size, first: p === 0, last: start + size >= content.length };
};

const filterProducts = (params: Record<string, unknown> = {}) => {
  let result = [...products];
  const search = String(params.search ?? '').trim().toLowerCase();
  if (search) result = result.filter(p => `${p.nom} ${p.description}`.toLowerCase().includes(search));
  if (params.categorieId) result = result.filter(p => p.categorie.id === Number(params.categorieId));
  if (params.prixMin !== undefined) result = result.filter(p => p.prix >= Number(params.prixMin));
  if (params.prixMax !== undefined) result = result.filter(p => p.prix <= Number(params.prixMax));
  if (params.actif !== undefined) result = result.filter(p => p.actif === params.actif);
  const sort = String(params.sort ?? 'nom,asc');
  const [field, direction] = sort.split(',');
  result.sort((a, b) => {
    const av = field === 'prix' ? a.prix : a.nom.toLowerCase();
    const bv = field === 'prix' ? b.prix : b.nom.toLowerCase();
    return (av < bv ? -1 : av > bv ? 1 : 0) * (direction === 'desc' ? -1 : 1);
  });
  return result;
};

const filterUsers = (params: Record<string, unknown> = {}) => {
  let result = [...users];
  const search = String(params.search ?? '').trim().toLowerCase();
  if (search) result = result.filter(u => `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(search));
  if (params.role) result = result.filter(u => u.role === params.role);
  if (params.actif !== undefined) result = result.filter(u => u.actif === params.actif);
  return result;
};

const response = <T,>(data: T) => Promise.resolve({ data });

const mockApi = {
  get: async <T = unknown>(url: string, config: { params?: Record<string, unknown> } = {}) => {
    const params = config.params ?? {};
    if (url === '/products') return response(page<T>(filterProducts(params) as T[], Number(params.page ?? 0), Number(params.size ?? 12)));
    if (url.startsWith('/products/')) return response(products.find(p => p.id === Number(url.split('/')[2])) as T);
    if (url === '/categories') return response(categories as T);
    if (url === '/products/stats') return response({ total: products.length, publie: products.filter(p => p.actif).length, brouillon: 2, archive: 1 });
    if (url === '/users/me') return response(demoUser as T);
    if (url === '/users') return response(page(filterUsers(params) as T[], Number(params.page ?? 0), Number(params.size ?? 20)));
    if (url === '/users/stats') return response({ total: users.length, actifs: users.filter(u => u.actif).length, enAttente: 1, inactifs: users.filter(u => !u.actif).length });
    if (url === '/orders/me') return response(page(orders.filter(o => o.utilisateur?.id === demoUser.id || true) as T[], Number(params.page ?? 0), Number(params.size ?? 10)));
    if (url === '/orders') return response(page(orders as T[], Number(params.page ?? 0), Number(params.size ?? 20)));
    if (url.startsWith('/orders/')) return response(orders.find(o => o.id === Number(url.split('/')[2])) as T);
    if (url === '/orders/stats') return response({ total: orders.length, enAttente: orders.filter(o => ['CONFIRMEE', 'EN_PREPARATION'].includes(o.statut)).length, tauxLivraison: 87.5, chiffreAffaires: orders.reduce((s, o) => s + o.montantTotal, 0) });
    if (url === '/panier') return response(cart as T);
    if (url === '/notifications') return response(page(notifications as T[], Number(params.page ?? 0), Number(params.size ?? 15)));
    if (url === '/notifications/unread-count') return response({ count: notifications.filter(n => !n.lu).length });
    if (url === '/payments') {
      const payments: Paiement[] = orders.map((o, i) => ({ id: 900 + i, montant: o.montantTotal, methode: i % 2 ? 'CINETPAY' : 'STRIPE', statut: i === 5 ? 'EN_ATTENTE' : 'REUSSI', transactionId: `TXN-${90000 + i}`, datePaiement: o.dateCommande, commande: o }));
      return response(page(payments as T[], Number(params.page ?? 0), Number(params.size ?? 20)));
    }
    if (url === '/payments/stats') return response({ total: orders.length, reussi: orders.length - 1, enAttente: 1, montant: orders.reduce((s, o) => s + o.montantTotal, 0) });
    if (url === '/monitoring/health') return response([
      { name: 'API Gateway', status: 'UP', latency: 42, uptime: '99.98%' },
      { name: 'Auth Service', status: 'UP', latency: 31, uptime: '99.99%' },
      { name: 'Product Service', status: 'UP', latency: 38, uptime: '99.97%' },
      { name: 'Order Service', status: 'UP', latency: 51, uptime: '99.96%' },
      { name: 'Payment Service', status: 'DEGRADED', latency: 124, uptime: '99.80%' },
    ]);
    if (url === '/monitoring/metrics') return response([
      { name: 'Requêtes/min', value: 1248, unit: 'req/min' },
      { name: 'Latence moyenne', value: 48, unit: 'ms' },
      { name: 'CPU', value: 36, unit: '%' },
      { name: 'Mémoire', value: 61, unit: '%' },
    ]);
    if (url === '/monitoring/logs') return response(page([
      { level: 'INFO', message: 'Application démarrée avec succès', source: 'gateway', timestamp: new Date().toISOString(), user: 'system' },
      { level: 'INFO', message: 'Commande créée', source: 'order-service', timestamp: new Date(Date.now() - 3600000).toISOString(), user: 'demo@nexusmarket.local' },
      { level: 'WARN', message: 'Latence élevée détectée sur payment-service', source: 'payment-service', timestamp: new Date(Date.now() - 7200000).toISOString(), user: 'system' },
      { level: 'INFO', message: 'Produit mis à jour', source: 'product-service', timestamp: new Date(Date.now() - 10800000).toISOString(), user: 'admin@nexusmarket.local' },
      { level: 'ERROR', message: 'Tentative de paiement refusée', source: 'payment-service', timestamp: new Date(Date.now() - 14400000).toISOString(), user: 'client@nexusmarket.local' },
    ] as T[], Number(params.page ?? 0), Number(params.size ?? 20)));
    if (url === '/notifications') return response(page(notifications as T[], Number(params.page ?? 0), Number(params.size ?? 15)));
    return response({} as T);
  },
  post: async <T = unknown>(url: string, body?: any) => {
    if (url === '/auth/login' || url === '/auth/register') return response({ user: demoUser, tokens: { accessToken: 'demo-access', refreshToken: 'demo-refresh', tokenType: 'Bearer', expiresIn: 3600 } } as T);
    if (url === '/panier/items') {
      const p = products.find(x => x.id === body?.produitId);
      if (p) {
        const existing = cart.items.find(i => i.produit.id === p.id);
        if (existing) existing.quantite += Number(body?.quantite ?? 1); else cart.items.push({ id: p.id, produit: p, quantite: Number(body?.quantite ?? 1) });
      }
      return response(cart as T);
    }
    if (url === '/orders') {
      const first = cart.items[0];
      const order: Commande = { id: 700 + orders.length, reference: `NEX-${Date.now().toString().slice(-6)}`, dateCommande: new Date().toISOString(), montantTotal: cart.items.reduce((s, i) => s + i.produit.prix * i.quantite, 0), statut: 'CONFIRMEE', details: cart.items.map(i => ({ id: i.id, produit: i.produit, quantite: i.quantite, prixUnitaire: i.produit.prix })), utilisateur: demoUser };
      orders.unshift(order); cart = { ...cart, items: [] }; return response(order as T);
    }
    if (url.includes('/payments/stripe/initiate')) return response({ clientSecret: 'demo_client_secret' } as T);
    if (url.includes('/payments/cinetpay/initiate')) return response({ paymentUrl: '#' } as T);
    return response({} as T);
  },
  put: async <T = unknown>(url: string, body?: any) => {
    if (url.startsWith('/panier/items/')) {
      const id = Number(url.split('/').pop()); const item = cart.items.find(i => i.id === id); if (item) item.quantite = Number(body?.quantite ?? item.quantite); return response(cart as T);
    }
    if (url === '/users/me') { Object.assign(demoUser, body); return response(demoUser as T); }
    if (url.startsWith('/products/')) { const id = Number(url.split('/')[2]); const p = products.find(x => x.id === id); if (p) Object.assign(p, { ...body, categorie: categories.find(c => c.id === Number(body.idCategorie)) ?? p.categorie }); return response(p as T); }
    return response({} as T);
  },
  patch: async <T = unknown>(url: string, body?: any) => {
    if (url.includes('/items/')) return response(cart as T);
    if (url.startsWith('/orders/') && url.endsWith('/statut')) { const id = Number(url.split('/')[2]); const o = orders.find(x => x.id === id); if (o) o.statut = body?.statut; return response(o as T); }
    if (url.startsWith('/users/') && url.endsWith('/toggle-block')) { const id = Number(url.split('/')[2]); const u = users.find(x => x.id === id); if (u) { u.bloque = !u.bloque; u.actif = !u.bloque; } return response(u as T); }
    if (url === '/users/me/password') return response({} as T);
    if (url.endsWith('/read-all')) { notifications.forEach(n => n.lu = true); return response({} as T); }
    if (url.endsWith('/read')) { const id = Number(url.split('/')[2]); const n = notifications.find(x => x.id === id); if (n) n.lu = true; return response({} as T); }
    return response({} as T);
  },
  delete: async <T = unknown>(url: string) => {
    if (url === '/panier') { cart = { ...cart, items: [] }; return response({} as T); }
    if (url.startsWith('/panier/items/')) { const id = Number(url.split('/').pop()); cart.items = cart.items.filter(i => i.id !== id); return response(cart as T); }
    if (url.startsWith('/notifications/')) { const id = Number(url.split('/').pop()); const index = notifications.findIndex(n => n.id === id); if (index >= 0) notifications.splice(index, 1); return response({} as T); }
    if (url.startsWith('/products/')) { const id = Number(url.split('/')[2]); const index = products.findIndex(p => p.id === id); if (index >= 0) products.splice(index, 1); return response({} as T); }
    return response({} as T);
  },
};

export default mockApi;
