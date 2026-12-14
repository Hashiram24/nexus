import { useState, useEffect } from 'react';
import { ShoppingCart, Bell, Search, Heart, Plus, Shield, Truck, Headphones, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import productService from '@/api/productService';
import panierService from '@/api/panierService';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/utils/toast';
import type { Produit, Categorie } from '@/types';

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const { addItem, totalItems } = useCartStore();
  const [products, setProducts] = useState<Produit[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [prods, cats] = await Promise.all([
          productService.getAll({ size: 4, actif: true }),
          productService.getCategories(),
        ]);
        setProducts(prods.content);
        setCategories(cats);
      } catch {} finally { setLoading(false); }
    };
    load();
  }, []);

  const handleAddToCart = async (p: Produit) => {
    addItem(p, 1);
    try { await panierService.addItem(p.id, 1); } catch {}
    toast.success(`${p.nom} ajouté au panier !`);
  };

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && search.trim()) navigate(`/catalogue?search=${encodeURIComponent(search)}`);
  };

  const cartCount = totalItems();

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navbar */}
      <header className="border-b border-gray-200 sticky top-0 bg-white/95 backdrop-blur-sm z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 flex items-center gap-3 md:gap-5">
          <span className="text-indigo-600 font-bold text-xl cursor-pointer flex-shrink-0" onClick={() => navigate('/home')}>
            Nexus<span className="text-gray-300 font-light">Market</span>
          </span>
          <div className="flex-1 min-w-0 max-w-md">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search} onChange={e => setSearch(e.target.value)} onKeyDown={handleSearch}
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition"
                placeholder="Rechercher produits..."
              />
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-5 text-sm">
            <button onClick={() => navigate('/catalogue')} className="text-indigo-600 font-semibold">Marketplace</button>
            <button className="text-gray-500 hover:text-gray-900 transition-colors">Solutions</button>
            <button className="text-gray-500 hover:text-gray-900 transition-colors">Enterprise</button>
          </nav>
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={() => navigate('/cart')} className="relative p-1.5 hover:bg-gray-100 rounded-xl transition-colors">
              <ShoppingCart size={18} className="text-gray-600" />
              {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{cartCount > 9 ? '9+' : cartCount}</span>}
            </button>
            <button onClick={() => navigate('/notifications')} className="p-1.5 hover:bg-gray-100 rounded-xl transition-colors">
              <Bell size={18} className="text-gray-600" />
            </button>
            <button onClick={() => navigate('/profile')} className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {user ? `${user.prenom?.[0]}${user.nom?.[0]}` : '?'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          <div className="lg:col-span-2 relative rounded-2xl overflow-hidden bg-gray-800 h-60">
            <img src="https://images.pexels.com/photos/1714208/pexels-photo-1714208.jpeg?auto=compress&cs=tinysrgb&w=800" alt="hero" className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 p-5 md:p-8 flex flex-col justify-end">
              <span className="bg-indigo-600 text-white text-xs px-2.5 py-0.5 rounded-full w-fit mb-2">Nouveauté 2026</span>
              <h1 className="text-white text-2xl font-bold leading-tight mb-2">Infrastructure B2B<br />nouvelle génération</h1>
              <p className="text-gray-300 text-sm mb-4 max-w-md">Équipez votre entreprise avec les solutions les plus performantes du marché.</p>
              <button onClick={() => navigate('/catalogue')} className="bg-white text-indigo-700 font-semibold text-sm px-5 py-2 rounded-xl w-fit hover:bg-indigo-50 transition-colors flex items-center gap-2">
                Explorer le catalogue <ArrowRight size={15} />
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex-1 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 p-5 text-white">
              <h3 className="font-bold text-lg mb-1">Offres SaaS annuelles</h3>
              <p className="text-indigo-200 text-sm mb-3">Économisez jusqu'à 25% sur les licences.</p>
              <button onClick={() => navigate('/catalogue')} className="text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all text-white/90 hover:text-white">
                Découvrir <ArrowRight size={14} />
              </button>
            </div>
            <div className="flex-1 rounded-2xl bg-gray-50 border border-gray-200 p-5">
              <h3 className="font-bold text-gray-800 mb-1">Cloud Certifié</h3>
              <p className="text-gray-500 text-sm">Infrastructure niveau 4 — uptime 99.99%.</p>
            </div>
          </div>
        </div>

        {/* Categories */}
        <h2 className="text-base font-bold text-gray-900 mb-3">Catégories</h2>
        <div className="flex flex-wrap gap-2 mb-8">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 w-28 bg-gray-200 rounded-xl animate-pulse" />)
            : categories.slice(0, 8).map(cat => (
              <button key={cat.id} onClick={() => navigate(`/catalogue?cat=${cat.id}`)}
                className="border border-gray-200 rounded-xl px-4 py-2.5 flex items-center gap-2 hover:border-indigo-300 hover:bg-indigo-50 transition-colors text-sm text-gray-600 hover:text-indigo-600 font-medium"
              >
                <Shield size={14} className="text-indigo-500" /> {cat.nom}
              </button>
            ))}
        </div>

        {/* Popular products */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">Produits populaires</h2>
          <button onClick={() => navigate('/catalogue')} className="text-sm text-indigo-600 font-medium hover:underline flex items-center gap-1">
            Voir tout <ArrowRight size={13} />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-10">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="border border-gray-200 rounded-2xl overflow-hidden animate-pulse">
                <div className="h-36 bg-gray-200" />
                <div className="p-4 space-y-2"><div className="h-3 bg-gray-200 rounded w-20" /><div className="h-4 bg-gray-200 rounded" /><div className="h-4 bg-gray-200 rounded w-3/4" /></div>
              </div>
            ))
            : products.map(p => (
              <div key={p.id} onClick={() => navigate(`/catalogue/${p.id}`)}
                className="border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
              >
                <div className="relative h-36 bg-gray-50">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.nom} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-200"><ShoppingCart size={28} /></div>
                  )}
                  <button className="absolute top-2.5 right-2.5 p-1.5 bg-white/90 rounded-full shadow hover:scale-110 transition-transform" onClick={e => e.stopPropagation()}>
                    <Heart size={13} className="text-gray-400 hover:text-red-400 transition-colors" />
                  </button>
                </div>
                <div className="p-3.5">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">{p.categorie.nom}</p>
                  <h3 className="font-semibold text-gray-900 text-sm mb-2 leading-tight">{p.nom}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-600 font-bold">{p.prix.toLocaleString('fr-FR')} €</span>
                    <button
                      onClick={e => { e.stopPropagation(); handleAddToCart(p); }}
                      disabled={p.stock === 0}
                      className="w-7 h-7 bg-indigo-600 disabled:bg-gray-300 rounded-full flex items-center justify-center hover:bg-indigo-700 transition-colors"
                    >
                      <Plus size={14} className="text-white" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Trust bar */}
        <div className="border-t border-gray-100 py-8 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 text-center mb-6">
          {[
            { icon: Shield, title: 'Paiement sécurisé', desc: 'Transactions chiffrées SSL 256-bit.' },
            { icon: Truck, title: 'Livraison express', desc: 'Expédition en 24h sur stock.' },
            { icon: Headphones, title: 'Support 24/7', desc: 'Une équipe d\'experts à votre disposition.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center gap-2.5">
              <div className="w-11 h-11 bg-indigo-100 rounded-full flex items-center justify-center">
                <Icon size={20} className="text-indigo-600" />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
              <p className="text-gray-500 text-xs max-w-xs">{desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="bg-gray-50 border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div>
            <div className="text-indigo-600 font-bold mb-1">NexusMarket</div>
            <p className="text-gray-400 text-xs">© 2026 Nexus. Tous droits réservés.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
            <span className="hover:text-gray-600 cursor-pointer">Confidentialité</span>
            <span className="hover:text-gray-600 cursor-pointer">CGU</span>
            <span className="hover:text-gray-600 cursor-pointer">Contact</span>
            <button onClick={() => logout()} className="text-red-400 hover:text-red-600 transition-colors">Déconnexion</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
