import { useState } from 'react';
import { Save, ShieldCheck, Package, Bell, Globe } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';

const defaults: [string, string][] = [
  ['PRODUCT_CREATE', 'Ajouter des produits'],
  ['PRODUCT_UPDATE', 'Modifier des produits'],
  ['PRODUCT_DELETE', 'Supprimer des produits'],
  ['STOCK_UPDATE', 'Modifier le stock'],
  ['SALE_CREATE', 'Effectuer une vente'],
  ['ORDER_PREPARE', 'Préparer une commande'],
  ['ORDER_SHIP', 'Expédier une commande'],
  ['DASHBOARD_FINANCE_VIEW', 'Voir le Dashboard financier'],
  ['PAYMENT_VIEW', 'Consulter les paiements'],
];

export default function AdminSettings() {
  const [checks, setChecks] = useState<string[]>(defaults.slice(0, 6).map(x => x[0]));

  const toggle = (k: string) =>
    setChecks(v => v.includes(k) ? v.filter(x => x !== k) : [...v, k]);

  return (
    <div className="min-h-screen" style={{ background: '#f8f9fb' }}>
      <AdminSidebar />
      <TopHeader brand="Nexus Admin" />
      <main className="nx-main">

        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-sm text-gray-500 mt-0.5">Configuration du back-office et des accès.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

          {/* Droits du personnel */}
          <section className="nx-card p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="text-indigo-600" size={19} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Droits du Personnel</h2>
                <p className="text-xs text-gray-500">Permissions par défaut à l'ajout d'un Personnel.</p>
              </div>
            </div>
            <div className="space-y-2">
              {defaults.map(([key, label]) => (
                <label key={key} className="flex items-center justify-between border border-gray-100 rounded-xl p-3 cursor-pointer hover:bg-gray-50 transition-colors">
                  <span>
                    <span className="block text-sm font-medium text-gray-800">{label}</span>
                    <span className="text-[11px] font-mono text-gray-400">{key}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={checks.includes(key)}
                    onChange={() => toggle(key)}
                    className="w-4 h-4 accent-indigo-600 flex-shrink-0 ml-3"
                  />
                </label>
              ))}
            </div>
            <button className="mt-5 nx-btn nx-btn-primary w-full justify-center">
              <Save size={15} /> Enregistrer
            </button>
          </section>

          <div className="space-y-5">
            {/* Règle de stock */}
            <section className="nx-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Package className="text-green-600" size={19} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Règle de stock</h2>
                  <p className="text-xs text-gray-500">Stratégie de gestion validée.</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { title: 'Stock physique', desc: 'Quantité réellement présente en entrepôt.' },
                  { title: 'Stock réservé', desc: 'Quantité engagée par les commandes confirmées.' },
                  { title: 'Stock disponible', desc: 'Physique − réservé. Détermine si une nouvelle commande est possible.' },
                ].map(({ title, desc }) => (
                  <div key={title} className="border border-gray-100 rounded-xl p-4">
                    <div className="font-semibold text-sm text-gray-900">{title}</div>
                    <div className="text-xs text-gray-500 mt-1">{desc}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Notifications */}
            <section className="nx-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Bell className="text-amber-600" size={19} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Notifications</h2>
                  <p className="text-xs text-gray-500">Alertes et événements système.</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Nouvelle commande', on: true },
                  { label: 'Paiement échoué', on: true },
                  { label: 'Stock critique', on: false },
                  { label: 'Nouveau compte Personnel', on: true },
                ].map(({ label, on }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-700">{label}</span>
                    <div className={`w-9 h-5 rounded-full flex items-center px-0.5 transition-colors ${on ? 'bg-indigo-500 justify-end' : 'bg-gray-200 justify-start'}`}>
                      <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Plateforme */}
            <section className="nx-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Globe className="text-blue-600" size={19} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Plateforme</h2>
                  <p className="text-xs text-gray-500">Configuration générale.</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nom de la plateforme</label>
                  <input className="nx-input" defaultValue="Nexus Commerce" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Langue par défaut</label>
                  <select className="nx-input">
                    <option>Français</option>
                    <option>English</option>
                  </select>
                </div>
                <button className="nx-btn nx-btn-primary w-full justify-center mt-2">
                  <Save size={15} /> Sauvegarder
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
