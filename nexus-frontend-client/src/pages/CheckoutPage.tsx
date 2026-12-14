import { useState } from 'react';
import { CheckCircle, Lock, CreditCard, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import { useCartStore } from '@/store/cartStore';
import orderService from '@/api/orderService';
import panierService from '@/api/panierService';
import { toast } from '@/utils/toast';

const steps = ['Livraison', 'Paiement', 'Confirmation'];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'STRIPE' | 'CINETPAY'>('STRIPE');
  const [form, setForm] = useState({
    prenom: '', nom: '', societe: '', adresse: '', ville: '', codePostal: '', pays: 'France', telephone: '',
    cardNumber: '', expiry: '', cvv: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subtotal = totalPrice();
  const tva = subtotal * 0.2;
  const total = subtotal + tva;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.prenom.trim()) e.prenom = 'Requis';
    if (!form.nom.trim()) e.nom = 'Requis';
    if (!form.adresse.trim()) e.adresse = 'Adresse requise';
    if (!form.ville.trim()) e.ville = 'Ville requise';
    if (!form.codePostal.trim()) e.codePostal = 'Code postal requis';
    if (paymentMethod === 'STRIPE') {
      if (!form.cardNumber.trim()) e.cardNumber = 'Numéro de carte requis';
      if (!form.expiry.trim()) e.expiry = 'Date requise';
      if (!form.cvv.trim()) e.cvv = 'CVV requis';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) { toast.error('Veuillez remplir tous les champs requis'); return; }
    if (items.length === 0) { toast.error('Votre panier est vide'); return; }
    setLoading(true);
    try {
      const adresseLivraison = `${form.adresse}, ${form.codePostal} ${form.ville}, ${form.pays}`;
      await orderService.create({ adresseLivraison, methodePaiement: paymentMethod });
      await panierService.clear();
      clearCart();
      toast.success('Commande passée avec succès !');
      navigate('/orders');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur lors de la commande';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof typeof form, label: string, placeholder: string, col?: boolean, type = 'text') => (
    <div className={col ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label} <span className="text-red-400">*</span></label>
      <input type={type} placeholder={placeholder} value={form[key]} onChange={e => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: '' }); }}
        className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${errors[key] ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
      />
      {errors[key] && <p className="text-xs text-red-500 mt-0.5">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-0.5">Finaliser la commande</h1>
        <p className="text-gray-500 text-sm mb-6">Vérifiez vos informations avant de confirmer</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-6">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i < 2 ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {i < 1 ? <CheckCircle size={13} /> : i + 1}
              </div>
              <span className={`text-sm font-medium ${i < 2 ? 'text-indigo-700' : 'text-gray-400'}`}>{s}</span>
              {i < steps.length - 1 && <div className="w-10 h-px bg-gray-200 ml-1" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <h2 className="font-bold text-gray-900 mb-4">Informations de livraison</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {field('prenom', 'Prénom', 'Jean')}
                {field('nom', 'Nom', 'Dupont')}
                {field('societe', 'Société', 'Acme Corp', true)}
                {field('adresse', 'Adresse', '128 Avenue de la République', true)}
                {field('ville', 'Ville', 'Paris')}
                {field('codePostal', 'Code postal', '75011')}
                {field('pays', 'Pays', 'France')}
                {field('telephone', 'Téléphone', '+33 6 00 00 00 00')}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">Paiement sécurisé</h2>
                <div className="flex items-center gap-1 text-xs text-gray-500"><Lock size={11} /> SSL 256-bit</div>
              </div>
              <div className="flex gap-2 mb-4">
                {([['STRIPE', 'Carte bancaire'], ['CINETPAY', 'CinetPay']] as const).map(([method, label]) => (
                  <button key={method} onClick={() => setPaymentMethod(method)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${paymentMethod === method ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                  >
                    <CreditCard size={14} /> {label}
                  </button>
                ))}
              </div>
              {paymentMethod === 'STRIPE' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Numéro de carte <span className="text-red-400">*</span></label>
                    <input placeholder="•••• •••• •••• 4242" value={form.cardNumber} onChange={e => setForm({ ...form, cardNumber: e.target.value })}
                      className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${errors.cardNumber ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                    />
                    {errors.cardNumber && <p className="text-xs text-red-500 mt-0.5">{errors.cardNumber}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Expiration <span className="text-red-400">*</span></label>
                      <input placeholder="MM/AA" value={form.expiry} onChange={e => setForm({ ...form, expiry: e.target.value })}
                        className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${errors.expiry ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">CVV <span className="text-red-400">*</span></label>
                      <input placeholder="•••" value={form.cvv} onChange={e => setForm({ ...form, cvv: e.target.value })}
                        className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${errors.cvv ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                      />
                    </div>
                  </div>
                </div>
              )}
              {paymentMethod === 'CINETPAY' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
                  Vous serez redirigé vers CinetPay pour finaliser le paiement en toute sécurité.
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:sticky lg:top-6">
              <h2 className="font-bold text-gray-900 mb-4">Récapitulatif</h2>
              <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                {items.map(i => (
                  <div key={i.produit.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 truncate pr-2">{i.produit.nom} × {i.quantite}</span>
                    <span className="font-medium text-gray-900 flex-shrink-0">{(i.produit.prix * i.quantite).toLocaleString('fr-FR')} €</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500"><span>Sous-total</span><span>{subtotal.toLocaleString('fr-FR')} €</span></div>
                <div className="flex justify-between text-gray-500"><span>TVA (20%)</span><span>{Math.round(tva).toLocaleString('fr-FR')} €</span></div>
                <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-100">
                  <span>Total TTC</span><span className="text-indigo-700">{Math.round(total).toLocaleString('fr-FR')} €</span>
                </div>
              </div>
              <button onClick={handleSubmit} disabled={loading}
                className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-md shadow-indigo-200"
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Traitement…</> : 'Confirmer la commande'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
