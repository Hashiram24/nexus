import { useState, useEffect, useCallback } from 'react';
import { Search, Download, Eye, Edit, ChevronDown, TrendingUp, ShoppingCart, DollarSign, Clock, Truck, Loader2 } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';
import { TableRowSkeleton, StatCardSkeleton } from '@/components/Skeleton';
import Pagination from '@/components/Pagination';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import orderService from '@/api/orderService';
import { toast } from '@/utils/toast';
import { debounce } from '@/utils/format';
import type { Commande, Page, StatutCommande } from '@/types';

const statusBadge: Record<string, string> = {
  CONFIRMEE: 'bg-gray-100 text-gray-600', EN_PREPARATION: 'bg-amber-100 text-amber-700',
  EXPEDIEE: 'bg-blue-100 text-blue-700', LIVREE: 'bg-green-100 text-green-700', ANNULEE: 'bg-red-100 text-red-700',
};
const statusLabel: Record<string, string> = {
  CONFIRMEE: 'Confirmée', EN_PREPARATION: 'En préparation', EXPEDIEE: 'Expédiée', LIVREE: 'Livrée', ANNULEE: 'Annulée',
};
const statuts: StatutCommande[] = ['CONFIRMEE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE', 'ANNULEE'];

export default function AdminOrders() {
  const [data, setData] = useState<Page<Commande> | null>(null);
  const [stats, setStats] = useState({ total: 0, enAttente: 0, tauxLivraison: 0, chiffreAffaires: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewOrder, setViewOrder] = useState<Commande | null>(null);
  const [editOrder, setEditOrder] = useState<Commande | null>(null);
  const [newStatut, setNewStatut] = useState<StatutCommande>('CONFIRMEE');
  const [updating, setUpdating] = useState(false);

  const load = async (s = search, p = page, f = statusFilter) => {
    setLoading(true);
    try {
      const res = await orderService.getAll({ search: s || undefined, statut: f || undefined, page: p, size: 10 });
      setData(res);
    } catch { toast.error('Erreur de chargement des commandes'); }
    finally { setLoading(false); }
  };

  const loadStats = async () => {
    try { const s = await orderService.getStats(); setStats(s); } catch {}
  };

  useEffect(() => { load(); loadStats(); }, []);
  const debouncedSearch = useCallback(debounce((val: unknown) => { setPage(0); load(val as string, 0, statusFilter); }, 400), [statusFilter]);

  const handleUpdateStatut = async () => {
    if (!editOrder) return;
    setUpdating(true);
    try {
      await orderService.updateStatut(editOrder.id, newStatut);
      toast.success('Statut mis à jour !');
      setEditOrder(null);
      load();
      loadStats();
    } catch { toast.error('Impossible de mettre à jour le statut'); }
    finally { setUpdating(false); }
  };

  const statsCards = [
    { label: 'Total commandes', value: stats.total.toLocaleString('fr-FR'), icon: ShoppingCart, color: 'indigo' },
    { label: 'Chiffre d\'affaires', value: `${stats.chiffreAffaires.toLocaleString('fr-FR')} €`, icon: DollarSign, color: 'green' },
    { label: 'En attente', value: stats.enAttente.toString(), icon: Clock, color: 'amber' },
    { label: 'Taux livraison', value: `${stats.tauxLivraison.toFixed(1)}%`, icon: Truck, color: 'purple' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <TopHeader brand="Control Center" />
      <div className="nx-main">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Gestion des commandes</h1>
            <p className="text-gray-500 text-sm mt-0.5">Toutes les commandes de la plateforme</p>
          </div>
          <button onClick={() => toast.info('Export en cours…')} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-indigo-200">
            <Download size={15} /> Exporter CSV
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {loading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) :
            statsCards.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 bg-${color}-100`}>
                  <Icon size={17} className={`text-${color}-600`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
              </div>
            ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={e => { setSearch(e.target.value); debouncedSearch(e.target.value); }}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 w-52 transition"
                placeholder="N° commande, client..." />
            </div>
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); load(search, 0, e.target.value); }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 text-gray-600"
            >
              <option value="">Tous les statuts</option>
              {statuts.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {!loading && (!data || data.content.length === 0) ? (
            <EmptyState icon={<ShoppingCart size={28} />} title="Aucune commande" description="Aucune commande ne correspond à vos critères." />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="text-left px-5 py-3 font-semibold">Référence</th>
                  <th className="text-left px-5 py-3 font-semibold">Client</th>
                  <th className="text-left px-5 py-3 font-semibold">Date</th>
                  <th className="text-left px-5 py-3 font-semibold">Montant</th>
                  <th className="text-left px-5 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />) :
                  data!.content.map(o => (
                    <tr key={o.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-semibold text-indigo-600">{o.reference}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-700">
                        {o.utilisateur ? `${o.utilisateur.prenom} ${o.utilisateur.nom}` : '—'}
                        {o.utilisateur && <p className="text-xs text-gray-400">{o.utilisateur.email}</p>}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">
                        {new Date(o.dateCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-bold text-gray-900">{o.montantTotal.toLocaleString('fr-FR')} €</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge[o.statut] ?? 'bg-gray-100 text-gray-500'}`}>
                          {statusLabel[o.statut] ?? o.statut}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setViewOrder(o)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title="Voir">
                            <Eye size={15} className="text-gray-500" />
                          </button>
                          <button onClick={() => { setEditOrder(o); setNewStatut(o.statut); }} className="p-1.5 hover:bg-indigo-50 rounded-lg transition-colors" title="Changer le statut">
                            <Edit size={15} className="text-indigo-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
          {data && data.totalPages > 1 && (
            <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={10} onPageChange={p => { setPage(p); load(search, p, statusFilter); }} />
          )}
        </div>
      </div>

      {/* View Modal */}
      <Modal open={!!viewOrder} onClose={() => setViewOrder(null)} title={`Commande ${viewOrder?.reference}`} size="lg">
        {viewOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400 mb-0.5">Date</p><p className="font-medium">{new Date(viewOrder.dateCommande).toLocaleString('fr-FR')}</p></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400 mb-0.5">Statut</p><span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge[viewOrder.statut]}`}>{statusLabel[viewOrder.statut]}</span></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400 mb-0.5">Montant TTC</p><p className="font-bold text-indigo-700 text-lg">{viewOrder.montantTotal.toLocaleString('fr-FR')} €</p></div>
              {viewOrder.utilisateur && <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400 mb-0.5">Client</p><p className="font-medium">{viewOrder.utilisateur.prenom} {viewOrder.utilisateur.nom}</p><p className="text-xs text-gray-400">{viewOrder.utilisateur.email}</p></div>}
            </div>
            {viewOrder.details && viewOrder.details.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-2">Articles</h3>
                <div className="space-y-2">
                  {viewOrder.details.map((d, i) => (
                    <div key={i} className="flex justify-between items-center bg-gray-50 rounded-xl p-3 text-sm">
                      <span className="text-gray-700">{d.produit.nom} × {d.quantite}</span>
                      <span className="font-semibold">{(d.prixUnitaire * d.quantite).toLocaleString('fr-FR')} €</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Statut Modal */}
      <Modal open={!!editOrder} onClose={() => setEditOrder(null)} title="Changer le statut" size="sm">
        {editOrder && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">Commande <span className="font-semibold text-indigo-600">{editOrder.reference}</span></p>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2">Nouveau statut</label>
              <div className="space-y-2">
                {statuts.map(s => (
                  <label key={s} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${newStatut === s ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <input type="radio" name="statut" value={s} checked={newStatut === s} onChange={() => setNewStatut(s)} className="accent-indigo-600" />
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge[s]}`}>{statusLabel[s]}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2 border-t border-gray-100">
              <button onClick={() => setEditOrder(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50">Annuler</button>
              <button onClick={handleUpdateStatut} disabled={updating} className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 disabled:opacity-60">
                {updating && <Loader2 size={13} className="animate-spin" />} Enregistrer
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
