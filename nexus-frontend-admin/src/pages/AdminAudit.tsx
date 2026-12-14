import { useMemo, useState } from 'react';
import { Eye, Filter, Search, X } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';

const logs = [
  { id:1, date:'04/10/2026 16:42', user:'Jean Dupont', role:'Personnel', action:'Confirmation de livraison', module:'Commandes', target:'CMD-00125', before:'EN_LIVRAISON', after:'LIVRÉE', result:'Succès' },
  { id:2, date:'04/10/2026 15:31', user:'Jean Dupont', role:'Personnel', action:'Modification du stock', module:'Produits', target:'PC-125', before:'20', after:'15', result:'Succès' },
  { id:3, date:'04/10/2026 14:18', user:'Administrateur', role:'Admin', action:'Permission modifiée', module:'Comptes', target:'Marie Nguema', before:'PAYMENT_VIEW: non', after:'PAYMENT_VIEW: oui', result:'Succès' },
  { id:4, date:'04/10/2026 13:47', user:'Administrateur', role:'Admin', action:'Compte bloqué', module:'Comptes', target:'Paul Martin', before:'Actif', after:'Bloqué', result:'Succès' },
  { id:5, date:'04/10/2026 11:02', user:'Marie Nguema', role:'Personnel', action:'Consultation rapport financier', module:'Dashboard', target:'CA mensuel', before:'—', after:'Consulté', result:'Succès' },
  { id:6, date:'04/10/2026 09:18', user:'Jean Dupont', role:'Personnel', action:'Accès refusé', module:'Dashboard', target:'Finance', before:'Sans droit', after:'403', result:'Refusé' },
];

export default function AdminAudit() {
  const [q, setQ] = useState('');
  const [module, setModule] = useState('Tous');
  const [selected, setSelected] = useState<typeof logs[number] | null>(null);

  const filtered = useMemo(() =>
    logs.filter(l =>
      (module === 'Tous' || l.module === module) &&
      Object.values(l).join(' ').toLowerCase().includes(q.toLowerCase())
    ), [q, module]);

  return (
    <div className="min-h-screen" style={{ background: '#f8f9fb' }}>
      <AdminSidebar />
      <TopHeader brand="Nexus Admin" />
      <main className="nx-main">

        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Traçabilité des opérations</h1>
          <p className="text-sm text-gray-500 mt-0.5">Journal métier : qui a fait quoi, quand, sur quel élément.</p>
        </div>

        <div className="nx-card overflow-hidden">
          {/* Filters */}
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Rechercher une opération…"
                className="nx-input pl-9"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={module}
                onChange={e => setModule(e.target.value)}
                className="nx-input w-auto"
              >
                {['Tous','Commandes','Produits','Comptes','Dashboard'].map(m => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <button className="nx-btn nx-btn-ghost">
                <Filter size={14} /> Filtres
              </button>
            </div>
          </div>

          {/* Table desktop */}
          <div className="nx-table-wrap hidden lg:block">
            <table className="nx-table">
              <thead>
                <tr>
                  <th>Date / Heure</th>
                  <th>Utilisateur</th>
                  <th>Rôle</th>
                  <th>Opération</th>
                  <th>Module</th>
                  <th>Élément</th>
                  <th>Résultat</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(l => (
                  <tr key={l.id}>
                    <td className="text-gray-500 text-xs whitespace-nowrap">{l.date}</td>
                    <td className="font-semibold text-gray-900">{l.user}</td>
                    <td>
                      <span className="nx-badge bg-gray-100 text-gray-600">{l.role}</span>
                    </td>
                    <td className="text-gray-700">{l.action}</td>
                    <td className="text-gray-500">{l.module}</td>
                    <td className="font-mono text-xs text-gray-600">{l.target}</td>
                    <td>
                      <span className={`nx-badge ${l.result === 'Succès' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {l.result}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => setSelected(l)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                        <Eye size={15} className="text-gray-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards mobile */}
          <div className="lg:hidden p-3 space-y-2">
            {filtered.map(l => (
              <button
                key={l.id}
                onClick={() => setSelected(l)}
                className="w-full text-left border border-gray-100 rounded-xl p-4 bg-white hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-gray-900 leading-snug">{l.action}</span>
                  <span className={`nx-badge flex-shrink-0 ${l.result === 'Succès' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {l.result}
                  </span>
                </div>
                <div className="text-xs text-gray-500">{l.user} · {l.role} · {l.module}</div>
                <div className="text-xs text-gray-400 mt-1">{l.date} · <span className="font-mono">{l.target}</span></div>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Detail modal */}
      {selected && (
        <div className="nx-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="nx-modal" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 flex items-start justify-between">
              <div>
                <h2 className="font-bold text-gray-900">Détail de l'opération</h2>
                <p className="text-xs text-gray-400 mt-0.5">Audit métier</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {Object.entries(selected).filter(([k]) => k !== 'id').map(([k, v]) => (
                <div key={k}>
                  <div className="text-[11px] text-gray-400 font-semibold uppercase tracking-wide mb-1">{k}</div>
                  <div className="font-medium text-gray-800 break-words">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
