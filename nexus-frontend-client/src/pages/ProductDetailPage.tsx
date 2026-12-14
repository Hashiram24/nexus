import { useState, useEffect } from 'react';
import { ShoppingCart, ArrowLeft, Heart, Star, Shield, Truck, Minus, Plus, Package, Loader2 } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import { ProductCardSkeleton } from '@/components/Skeleton';
import productService from '@/api/productService';
import panierService from '@/api/panierService';
import { useCartStore } from '@/store/cartStore';
import { toast } from '@/utils/toast';
import type { Produit } from '@/types';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const [product, setProduct] = useState<Produit | null>(null);
  const [related, setRelated] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const p = await productService.getById(parseInt(id));
        setProduct(p);
        const rel = await productService.getAll({ categorieId: p.categorie.id, size: 4 });
        setRelated(rel.content.filter(r => r.id !== p.id));
      } catch { toast.error('Produit introuvable'); navigate('/catalogue'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      addItem(product, qty);
      await panierService.addItem(product.id, qty);
      toast.success(`${product.nom} ajouté au panier !`);
    } catch { toast.error('Erreur lors de l\'ajout'); }
    finally { setAdding(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <MarketplaceSidebar />
        <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6 animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-32 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="h-80 bg-gray-200 rounded-2xl" />
            <div className="space-y-4"><div className="h-8 bg-gray-200 rounded" /><div className="h-6 bg-gray-200 rounded w-32" /><div className="h-24 bg-gray-200 rounded" /></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-5 transition-colors">
          <ArrowLeft size={16} /> Retour au catalogue
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-10">
          {/* Image */}
          <div className="relative">
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden h-80">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.nom} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-200">
                  <Package size={48} />
                </div>
              )}
            </div>
            <button onClick={() => setLiked(!liked)} className={`absolute top-4 right-4 p-2 rounded-full shadow-md transition-all ${liked ? 'bg-red-500 text-white scale-110' : 'bg-white text-gray-400 hover:scale-110'}`}>
              <Heart size={18} />
            </button>
          </div>

          {/* Details */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-0.5 rounded-full">{product.categorie.nom}</span>
              {product.actif && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Disponible</span>}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">{product.nom}</h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} />)}</div>
              <span className="text-xs text-gray-500">4.2 · 28 avis</span>
            </div>

            <p className="text-gray-600 text-sm mb-5 leading-relaxed">{product.description ?? 'Aucune description disponible.'}</p>

            <div className="flex items-end gap-3 mb-5">
              <span className="text-4xl font-bold text-indigo-700">{product.prix.toLocaleString('fr-FR')} €</span>
              <span className="text-sm text-gray-400 line-through mb-1">{Math.round(product.prix * 1.2).toLocaleString('fr-FR')} €</span>
              <span className="text-sm text-green-600 font-semibold mb-1">-17%</span>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 hover:bg-gray-50 transition-colors text-gray-500"><Minus size={14} /></button>
                <span className="px-4 py-2 font-semibold text-gray-900 border-x border-gray-200 min-w-12 text-center">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-3 py-2 hover:bg-gray-50 transition-colors text-gray-500"><Plus size={14} /></button>
              </div>
              <span className={`text-xs font-medium ${product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-amber-600' : 'text-red-500'}`}>
                {product.stock === 0 ? 'Rupture de stock' : `${product.stock} en stock`}
              </span>
            </div>

            <div className="flex gap-2 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={adding || product.stock === 0}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors shadow-md shadow-indigo-200"
              >
                {adding ? <Loader2 size={16} className="animate-spin" /> : <ShoppingCart size={16} />}
                {product.stock === 0 ? 'Indisponible' : `Ajouter au panier (${qty})`}
              </button>
            </div>

            <div className="space-y-2.5">
              {[
                { icon: Shield, text: 'Paiement 100% sécurisé' },
                { icon: Truck, text: 'Livraison express 24h' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-gray-600">
                  <Icon size={14} className="text-indigo-500 flex-shrink-0" /> {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-4">Produits similaires</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {related.slice(0, 4).map(p => (
                <button key={p.id} onClick={() => navigate(`/catalogue/${p.id}`)}
                  className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow text-left"
                >
                  <div className="h-32 bg-gray-50 flex items-center justify-center">
                    {p.imageUrl ? <img src={p.imageUrl} alt={p.nom} className="w-full h-full object-cover" /> : <Package size={22} className="text-gray-200" />}
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-gray-400 mb-0.5">{p.categorie.nom}</p>
                    <p className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1">{p.nom}</p>
                    <p className="text-indigo-600 font-bold text-sm">{p.prix.toLocaleString('fr-FR')} €</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
