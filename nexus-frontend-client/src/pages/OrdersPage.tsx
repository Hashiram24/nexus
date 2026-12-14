import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import { TableRowSkeleton } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import orderService from '@/api/orderService';
import { toast } from '@/utils/toast';
import type { Commande, StatutCommande, Page } from '@/types';

type FilterValue = 'all' | 'active' | StatutCommande;
const filters: { label: string; value: FilterValue }[] = [
  { label: 'Toutes', value: 'all' },
  { label: 'En cours', value: 'active' },
  { label: 'Livrées', value: 'LIVREE' },
  { label: 'Annulées', value: 'ANNULEE' },
];

const statusBadge: Record<StatutCommande, string> = {
  LIVREE: 'bg-green-100 text-green-700',
  EXPEDIEE: 'bg-blue-100 text-blue-700',
  EN_PREPARATION: 'bg-amber-100 text-amber-700',
  CONFIRMEE: 'bg-gray-100 text-gray-600',
  ANNULEE: 'bg-red-100 text-red-700',
};
const statusLabel: Record<StatutCommande, string> = {
  LIVREE: 'Livrée', EXPEDIEE: 'Expédiée', EN_PREPARATION: 'En préparation', CONFIRMEE: 'Confirmée', ANNULEE: 'Annulée',
};
const steps: StatutCommande[] = ['CONFIRMEE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE'];

export default function OrdersPage() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [data, setData] = useState<Page<Commande> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const statut = activeFilter === 'all' ? undefined : activeFilter === 'active' ? undefined : activeFilter;
      const res = await orderService.getMyOrders({ page, size: 5, statut, search: search || undefined });
      setData(res);
    } catch {
      toast.error('Erreur lors du chargement des commandes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [activeFilter, page, search]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-0.5">Mes Commandes</h1>
        <p className="text-gray-500 text-sm mb-5">Suivi de vos achats</p>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap gap-2">
            {filters.map(f => (
              <button key={f.value} onClick={() => { setActiveFilter(f.value); setPage(0); }}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${activeFilter === f.value ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
              className="w-full md:w-auto pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 transition"
              placeholder="N° commande..."
            />
          </div>
        </div>

        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-2xl p-5">
                <div className="animate-pulse space-y-3">
                  <div className="flex justify-between"><div className="h-4 bg-gray-200 rounded w-32" /><div className="h-4 bg-gray-200 rounded w-20" /></div>
                  <div className="h-3 bg-gray-200 rounded w-48" />
                  <div className="h-16 bg-gray-100 rounded-xl" />
                </div>
              </div>
            ))
          ) : !data || data.content.length === 0 ? (
            <EmptyState icon={<Package size={28} />} title="Aucune commande trouvée" description="Vous n'avez pas encore passé de commande." action={<button onClick={() => window.location.href = '/catalogue'} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Découvrir le catalogue</button>} />
          ) : (
            data.content.map(order => {
              const idx = steps.indexOf(order.statut);
              const cancelled = order.statut === 'ANNULEE';
              return (
                <div key={order.id} className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-sm transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center">
                        <Package size={17} className="text-indigo-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 text-sm">{order.reference}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge[order.statut]}`}>{statusLabel[order.statut]}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{new Date(order.dateCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{order.details?.length ?? 0} article{(order.details?.length ?? 0) > 1 ? 's' : ''}</p>
                      <p className="text-indigo-600 font-bold">{order.montantTotal.toLocaleString('fr-FR')} €</p>
                    </div>
                  </div>

                  {order.details && order.details.length > 0 && (
                    <div className="bg-gray-50 rounded-xl p-3 mb-3">
                      {order.details.slice(0, 2).map((d, i) => (
                        <div key={i} className="flex items-center justify-between text-sm py-0.5">
                          <span className="text-gray-700">{d.produit.nom}</span>
                          <span className="text-gray-400">× {d.quantite}</span>
                        </div>
                      ))}
                      {(order.details.length ?? 0) > 2 && <p className="text-xs text-gray-400 mt-1">et {order.details.length - 2} autres…</p>}
                    </div>
                  )}

                  {!cancelled ? (
                    <div className="flex items-center justify-between mb-3 px-1">
                      {steps.map((step, i) => {
                        const done = i <= idx;
                        const isCurrent = i === idx;
                        return (
                          <div key={step} className="flex items-center flex-1 last:flex-none">
                            <div className="flex flex-col items-center gap-1">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${done ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-400'} ${isCurrent ? 'ring-4 ring-indigo-100' : ''}`}>
                                {i < idx ? <CheckCircle size={12} /> : i === idx ? <Clock size={11} /> : <span className="text-[10px]">{i + 1}</span>}
                              </div>
                              <span className={`text-[10px] ${done ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}>
                                {statusLabel[step]}
                              </span>
                            </div>
                            {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-1 -mt-4 ${i < idx ? 'bg-indigo-600' : 'bg-gray-200'}`} />}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-red-500 mb-3 bg-red-50 rounded-xl p-3">
                      <XCircle size={15} /> Commande annulée
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button className="border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors">
                      Voir détails
                    </button>
                    {order.statut === 'EXPEDIEE' && (
                      <button onClick={()=>navigate('/order-tracking')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors">
                        <Truck size={14} /> Suivre
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="bg-white border border-gray-200 rounded-2xl mt-4">
            <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={5} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
