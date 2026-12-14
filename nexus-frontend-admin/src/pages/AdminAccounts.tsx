import { useMemo, useState } from 'react';
import { Ban, CheckCircle2, KeyRound, Search, ShieldCheck, UserPlus, X } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';

type Person = {
  id: number; name: string; email: string;
  role: 'Personnel' | 'Client';
  status: 'Actif' | 'Bloqué';
  permissions: string[];
};

const initial: Person[] = [
  { id:1, name:'Jean Dupont', email:'jean@nexus.local', role:'Personnel', status:'Actif', permissions:['PRODUCT_VIEW','PRODUCT_CREATE','PRODUCT_UPDATE','ORDER_VIEW','ORDER_PREPARE','ORDER_SHIP','SALE_CREATE'] },
  { id:2, name:'Marie Nguema', email:'marie@nexus.local', role:'Personnel', status:'Actif', permissions:['DASHBOARD_FINANCE_VIEW','PAYMENT_VIEW','SALES_VIEW','REPORT_VIEW'] },
  { id:3, name:'Paul Martin', email:'paul@nexus.local', role:'Personnel', status:'Bloqué', permissions:['PRODUCT_VIEW','STOCK_VIEW'] },
  { id:4, name:'Client Démo', email:'client@nexus.local', role:'Client', status:'Actif', permissions:[] },
];

const permissionGroups: Record<string, string[]> = {
  Dashboard: ['DASHBOARD_FINANCE_VIEW'],
  Produits: ['PRODUCT_VIEW','PRODUCT_CREATE','PRODUCT_UPDATE','PRODUCT_DELETE'],
  Stock: ['STOCK_VIEW','STOCK_UPDATE'],
  Ventes: ['SALE_CREATE','SALES_VIEW','SALE_CANCEL'],
  Commandes: ['ORDER_VIEW','ORDER_PREPARE','ORDER_SHIP','ORDER_CANCEL'],
  Paiements: ['PAYMENT_VIEW'],
  Rapports: ['REPORT_VIEW'],
};

export default function AdminAccounts() {
  const [rows, setRows] = useState(initial);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Person | null>(null);

  const filtered = useMemo(() =>
    rows.filter(r => `${r.name} ${r.email}`.toLowerCase().includes(query.toLowerCase()))
  , [rows, query]);

  const toggle = (id: number) =>
    setRows(v => v.map(r => r.id === id ? { ...r, status: r.status === 'Actif' ? 'Bloqué' : 'Actif' } : r));

  const save = (p: Person) => { setRows(v => v.map(r => r.id === p.id ? p : r)); setSelected(null); };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen" style={{ background: '#f8f9fb' }}>
      <AdminSidebar />
      <TopHeader brand="Nexus Admin" />
      <main className="nx-main">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Comptes & privilèges</h1>
            <p className="text-sm text-gray-500 mt-0.5">Gestion du Personnel, blocage et permissions métier.</p>
          </div>
          <button className="nx-btn nx-btn-primary self-start sm:self-auto">
            <UserPlus size={15} /> Ajouter un Personnel
          </button>
        </div>

        <div className="nx-card overflow-hidden">
          {/* Search bar */}
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="nx-input pl-9"
                placeholder="Rechercher un compte…"
              />
            </div>
            <div className="text-xs text-gray-500">{filtered.length} compte(s)</div>
          </div>

          {/* Table desktop */}
          <div className="hidden md:block nx-table-wrap">
            <table className="nx-table">
              <thead>
                <tr>
                  <th>Compte</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Permissions</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {initials(r.name)}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm">{r.name}</div>
                          <div className="text-xs text-gray-400">{r.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="nx-badge bg-gray-100 text-gray-700">{r.role}</span></td>
                    <td>
                      <span className={`nx-badge ${r.status === 'Actif' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="text-sm text-gray-500">{r.permissions.length} droit(s)</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setSelected(r)} className="nx-btn nx-btn-ghost text-xs py-1.5 px-3">
                          <KeyRound size={13} /> Droits
                        </button>
                        <button
                          onClick={() => toggle(r.id)}
                          className={`nx-btn text-xs py-1.5 px-3 ${r.status === 'Actif' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}
                        >
                          {r.status === 'Actif'
                            ? <><Ban size={13} /> Bloquer</>
                            : <><CheckCircle2 size={13} /> Débloquer</>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards mobile */}
          <div className="md:hidden p-3 space-y-2">
            {filtered.map(r => (
              <div key={r.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {initials(r.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-gray-900 truncate">{r.name}</div>
                      <div className="text-xs text-gray-400 truncate">{r.email}</div>
                    </div>
                  </div>
                  <span className={`nx-badge flex-shrink-0 ${r.status === 'Actif' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {r.status}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-500">{r.role} · {r.permissions.length} droit(s)</span>
                  <div className="flex gap-2">
                    <button onClick={() => setSelected(r)} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <KeyRound size={15} className="text-gray-600" />
                    </button>
                    <button
                      onClick={() => toggle(r.id)}
                      className={`p-2 rounded-lg border ${r.status === 'Actif' ? 'border-red-100 bg-red-50' : 'border-green-100 bg-green-50'}`}
                    >
                      {r.status === 'Actif'
                        ? <Ban size={15} className="text-red-500" />
                        : <CheckCircle2 size={15} className="text-green-600" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Permission modal */}
      {selected && <PermissionModal person={selected} onClose={() => setSelected(null)} onSave={save} />}
    </div>
  );
}

function PermissionModal({ person, onClose, onSave }: { person: Person; onClose: () => void; onSave: (p: Person) => void }) {
  const [draft, setDraft] = useState(person.permissions);
  const toggle = (p: string) => setDraft(v => v.includes(p) ? v.filter(x => x !== p) : [...v, p]);

  return (
    <div className="nx-modal-backdrop" onClick={onClose}>
      <div className="nx-modal" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-gray-100 flex items-start justify-between">
          <div>
            <h2 className="font-bold text-gray-900">Permissions de {person.name}</h2>
            <p className="text-xs text-gray-500 mt-0.5">Rôle : {person.role}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X size={18} className="text-gray-500" />
          </button>
        </div>
        <div className="p-5 space-y-5 overflow-y-auto">
          {Object.entries(permissionGroups).map(([group, perms]) => (
            <section key={group}>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">{group}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {perms.map(p => (
                  <label key={p} className="flex items-center gap-3 border border-gray-100 rounded-xl p-3 cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={draft.includes(p)}
                      onChange={() => toggle(p)}
                      className="w-4 h-4 accent-indigo-600 flex-shrink-0"
                    />
                    <span className="text-xs font-medium text-gray-700 break-all">{p}</span>
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="p-5 border-t border-gray-100 flex justify-end gap-2">
          <button onClick={onClose} className="nx-btn nx-btn-ghost">Annuler</button>
          <button onClick={() => onSave({ ...person, permissions: draft })} className="nx-btn nx-btn-primary">
            <ShieldCheck size={15} /> Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}
