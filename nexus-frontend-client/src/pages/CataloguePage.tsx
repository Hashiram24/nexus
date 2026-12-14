import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Star, ShoppingCart, Heart, ChevronDown, X, SlidersHorizontal } from 'lucide-react';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import { ProductCardSkeleton } from '@/components/Skeleton';
import Pagination from '@/components/Pagination';
import EmptyState from '@/components/EmptyState';
import productService from '@/api/productService';
import panierService from '@/api/panierService';
import { useCartStore } from '@/store/cartStore';
import { toast } from '@/utils/toast';
import { debounce } from '@/utils/format';
import type { Produit, Categorie, Page } from '@/types';
import { useNavigate } from 'react-router-dom';

export default function CataloguePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Page<Produit> | null>(null);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<number | null>(null);
  const [prixMin, setPrixMin] = useState('');
  const [prixMax, setPrixMax] = useState('');
  const [page, setPage] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('nom,asc');
  const { addItem } = useCartStore();

  const loadCategories = async () => {
    try {
      const cats = await productService.getCategories();
      setCategories(cats);
    } catch {}
  };

  const loadProducts = useCallback(async (currentSearch: string, catId: number | null, min: string, max: string, pg: number, sort: string) => {
    setLoading(true);
    try {
      const data = await productService.getAll({
        search: currentSearch || undefined,
        categorieId: catId ?? undefined,
        prixMin: min ? parseFloat(min) : undefined,
        prixMax: max ? parseFloat(max) : undefined,
        page: pg, size: 9, sort,
      });
      setProducts(data);
    } catch {
      toast.error('Erreur lors du chargement des produits');
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedSearch = useCallback(debounce((val: unknown) => {
    setPage(0);
    loadProducts(val as string, selectedCat, prixMin, prixMax, 0, sortBy);
  }, 400), [selectedCat, prixMin, prixMax, sortBy]);

  useEffect(() => { loadCategories(); }, []);

  useEffect(() => { loadProducts(search, selectedCat, prixMin, prixMax, page, sortBy); },
    [selectedCat, prixMin, prixMax, page, sortBy]);

  const handleAddToCart = async (p: Produit) => {
    try {
      addItem(p, 1);
      await panierService.addItem(p.id, 1);
      toast.success(`${p.nom} ajouté au panier !`);
    } catch {
      toast.error('Erreur lors de l\'ajout au panier');
    }
  };

  const handleCatSelect = (id: number | null) => {
    setSelectedCat(id);
    setPage(0);
  };

  const handleApplyFilters = () => {
    setPage(0);
    loadProducts(search, selectedCat, prixMin, prixMax, 0, sortBy);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setSearch(''); setSelectedCat(null); setPrixMin(''); setPrixMax(''); setPage(0); setSortBy('nom,asc');
    loadProducts('', null, '', '', 0, 'nom,asc');
  };

  const hasFilters = search || selectedCat || prixMin || prixMax;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Catalogue Produits</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {products ? `${products.totalElements} produit${products.totalElements > 1 ? 's' : ''} disponible${products.totalElements > 1 ? 's' : ''}` : 'Chargement...'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); debouncedSearch(e.target.value); }}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 w-full sm:w-52 transition"
                placeholder="Rechercher..."
              />
              {search && <button onClick={() => { setSearch(''); debouncedSearch(''); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X size={13} /></button>}
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3 py-2 text-sm border rounded-xl bg-white transition-colors ${showFilters || hasFilters ? 'border-indigo-400 text-indigo-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              <SlidersHorizontal size={14} /> Filtres {hasFilters && <span className="bg-indigo-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">!</span>}
            </button>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 text-gray-600"
            >
              <option value="nom,asc">Nom A→Z</option>
              <option value="nom,desc">Nom Z→A</option>
              <option value="prix,asc">Prix croissant</option>
              <option value="prix,desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-5 shadow-sm">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1 min-w-48">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Prix min (€)</label>
                <input type="number" value={prixMin} onChange={e => setPrixMin(e.target.value)} placeholder="0"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200" />
              </div>
              <div className="flex-1 min-w-48">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Prix max (€)</label>
                <input type="number" value={prixMax} onChange={e => setPrixMax(e.target.value)} placeholder="Illimité"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200" />
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={handleApplyFilters} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
                  Appliquer
                </button>
                <button onClick={handleClearFilters} className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50 transition-colors">
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button onClick={() => handleCatSelect(null)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCat === null ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}
          >
            Tous
          </button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => handleCatSelect(cat.id)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCat === cat.id ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}
            >
              {cat.nom}
            </button>
          ))}
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : !products || products.content.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart size={28} />}
            title="Aucun produit trouvé"
            description="Essayez de modifier vos filtres de recherche ou revenez plus tard."
            action={hasFilters ? <button onClick={handleClearFilters} className="text-sm text-indigo-600 hover:underline">Effacer les filtres</button> : undefined}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.content.map(p => (
                <div key={p.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
                  <div className="relative h-44 bg-gray-50 cursor-pointer" onClick={() => navigate(`/catalogue/${p.id}`)}>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.nom} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <ShoppingCart size={32} />
                      </div>
                    )}
                    {p.stock <= 5 && p.stock > 0 && (
                      <span className="absolute top-3 left-3 bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                        Plus que {p.stock} !
                      </span>
                    )}
                    {p.stock === 0 && (
                      <span className="absolute top-3 left-3 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">Rupture</span>
                    )}
                    <button className="absolute top-3 right-3 p-1.5 bg-white/90 rounded-full shadow hover:scale-110 transition-transform" onClick={e => e.stopPropagation()}>
                      <Heart size={14} className="text-gray-400 hover:text-red-400 transition-colors" />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{p.categorie.nom}</p>
                    <h3 className="font-semibold text-gray-900 text-sm mb-1 leading-tight cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => navigate(`/catalogue/${p.id}`)}>
                      {p.nom}
                    </h3>
                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">{p.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-700 font-bold text-lg">{p.prix.toLocaleString('fr-FR')} €</span>
                      <button
                        disabled={p.stock === 0}
                        onClick={() => handleAddToCart(p)}
                        className="flex items-center gap-1.5 bg-indigo-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs px-3 py-1.5 rounded-xl hover:bg-indigo-700 transition-colors font-medium"
                      >
                        <ShoppingCart size={13} /> {p.stock === 0 ? 'Indispo.' : 'Ajouter'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl mt-4 overflow-hidden">
              <Pagination page={products.number} totalPages={products.totalPages} totalElements={products.totalElements} size={9} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
