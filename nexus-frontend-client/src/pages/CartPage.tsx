import { useEffect, useState } from 'react';
import { Trash2, Plus, Minus, ArrowRight, ShoppingCart, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import EmptyState from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { useCartStore } from '@/store/cartStore';
import panierService from '@/api/panierService';
import { toast } from '@/utils/toast';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantite, clearCart, totalPrice, totalItems } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [syncLoading, setSyncLoading] = useState<number | null>(null);

  const subtotal = totalPrice();
  const tva = subtotal * 0.2;
  const total = subtotal + tva;

  const handleUpdateQty = async (produitId: number, itemId: number, qty: number) => {
    if (qty < 1) return;
    setSyncLoading(produitId);
    try {
      updateQuantite(produitId, qty);
      await panierService.updateItem(itemId, qty);
    } catch {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setSyncLoading(null);
    }
  };

  const handleRemove = async (produitId: number, itemId: number) => {
    setSyncLoading(produitId);
    try {
      removeItem(produitId);
      await panierService.removeItem(itemId);
      toast.info('Article retiré du panier');
    } catch {
      toast.error('Erreur lors de la suppression');
    } finally {
      setSyncLoading(null);
    }
  };

  const handleClear = async () => {
    setLoading(true);
    try {
      clearCart();
      await panierService.clear();
      toast.info('Panier vidé');
    } catch {} finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <MarketplaceSidebar />
        <div className="md:ml-44 flex-1 min-w-0 flex items-center justify-center p-4 pt-16">
          <EmptyState
            icon={<ShoppingCart size={32} />}
            title="Votre panier est vide"
            description="Découvrez nos produits et ajoutez-les à votre panier."
            action={
              <button onClick={() => navigate('/catalogue')} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors">
                Parcourir le catalogue
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-bold text-gray-900">Votre Panier</h1>
          <button onClick={handleClear} disabled={loading} className="text-xs text-red-400 hover:text-red-600 hover:underline transition-colors">
            Vider le panier
          </button>
        </div>
        <p className="text-gray-500 text-sm mb-6">{totalItems()} article{totalItems() > 1 ? 's' : ''}</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map(item => (
              <div key={item.produit.id} className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
                <div className="w-18 h-14 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 w-16">
                  {item.produit.imageUrl ? (
                    <img src={item.produit.imageUrl} alt={item.produit.nom} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingCart size={18} /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">{item.produit.categorie.nom}</p>
                  <h3 className="font-semibold text-gray-900 text-sm truncate">{item.produit.nom}</h3>
                  <p className="text-indigo-700 font-bold mt-0.5">{item.produit.prix.toLocaleString('fr-FR')} €</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={syncLoading === item.produit.id}
                    onClick={() => handleUpdateQty(item.produit.id, item.produit.id, item.quantite - 1)}
                    className="w-7 h-7 border border-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 transition-colors"
                  >
                    <Minus size={12} />
                  </button>
                  {syncLoading === item.produit.id
                    ? <div className="w-6 h-6 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mx-1" />
                    : <span className="w-7 text-center text-sm font-semibold">{item.quantite}</span>
                  }
                  <button
                    disabled={syncLoading === item.produit.id}
                    onClick={() => handleUpdateQty(item.produit.id, item.produit.id, item.quantite + 1)}
                    className="w-7 h-7 border border-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 transition-colors"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <div className="font-bold text-gray-900 w-20 text-right">
                  {(item.produit.prix * item.quantite).toLocaleString('fr-FR')} €
                </div>
                <button onClick={() => handleRemove(item.produit.id, item.produit.id)} disabled={syncLoading === item.produit.id}
                  className="p-2 hover:bg-red-50 rounded-xl transition-colors ml-1 disabled:opacity-50"
                >
                  <Trash2 size={15} className="text-red-400" />
                </button>
              </div>
            ))}

            <div className="bg-white border border-gray-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Tag size={15} className="text-gray-400" />
                <p className="text-sm font-semibold text-gray-700">Code promotionnel</p>
              </div>
              <div className="flex gap-2">
                <input value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder="NEXUS2026"
                  className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition"
                />
                <button onClick={() => toast.info('Vérification du code...')}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Appliquer
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:sticky lg:top-6">
              <h2 className="font-bold text-gray-900 mb-4">Récapitulatif</h2>
              <div className="space-y-2.5 text-sm mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total ({totalItems()} articles)</span>
                  <span className="font-medium">{subtotal.toLocaleString('fr-FR')} €</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Livraison express</span>
                  <span className="text-green-600 font-medium">Gratuite</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>TVA (20%)</span>
                  <span className="font-medium">{Math.round(tva).toLocaleString('fr-FR')} €</span>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-3 mb-5">
                <div className="flex justify-between font-bold text-gray-900">
                  <span>Total TTC</span>
                  <span className="text-indigo-700 text-xl">{Math.round(total).toLocaleString('fr-FR')} €</span>
                </div>
              </div>
              <button onClick={() => navigate('/checkout')}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-md shadow-indigo-200"
              >
                Passer la commande <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/catalogue')} className="w-full text-gray-400 hover:text-gray-600 text-sm mt-3 py-1.5 transition-colors">
                ← Continuer mes achats
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
