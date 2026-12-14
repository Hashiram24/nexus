import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package, ArrowUpRight, RefreshCw, Loader2 } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';
import { StatCardSkeleton } from '@/components/Skeleton';
import orderService from '@/api/orderService';
import userService from '@/api/userService';
import productService from '@/api/productService';
import { toast } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';
import type { Commande } from '@/types';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<Commande[]>([]);
  const [stats, setStats] = useState({ revenue: 0, orders: 0, users: 0, products: 0 });
  const [period, setPeriod] = useState('month');

  const load = async () => {
    setLoading(true);
    try {
      const [orderStats, userStats, productStats, ordersPage] = await Promise.all([
        orderService.getStats().catch(() => ({ total: 0, enAttente: 0, tauxLivraison: 0, chiffreAffaires: 0 })),
        userService.getStats().catch(() => ({ total: 0, actifs: 0, enAttente: 0, inactifs: 0 })),
        productService.getStats().catch(() => ({ total: 0, publie: 0, brouillon: 0, archive: 0 })),
        orderService.getAll({ size: 5 }).catch(() => ({ content: [] as Commande[], totalElements: 0, totalPages: 0, number: 0, size: 5, first: true, last: true })),
      ]);
      setStats({ revenue: orderStats.chiffreAffaires, orders: orderStats.total, users: userStats.total, products: productStats.total });
      setRecentOrders(ordersPage.content);
    } catch { toast.error('Erreur de chargement du dashboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const statCards = [
    { label: "Chiffre d'affaires", value: `${stats.revenue.toLocaleString('fr-FR')} €`, change: '+18.2%', up: true, icon: DollarSign, color: 'indigo', path: '/admin/orders' },
    { label: 'Total commandes', value: stats.orders.toLocaleString('fr-FR'), change: '+12.5%', up: true, icon: ShoppingCart, color: 'green', path: '/admin/orders' },
    { label: 'Utilisateurs', value: stats.users.toLocaleString('fr-FR'), change: '+22.1%', up: true, icon: Users, color: 'amber', path: '/admin/accounts' },
    { label: 'Produits', value: stats.products.toLocaleString('fr-FR'), change: '+3.2%', up: true, icon: Package, color: 'purple', path: '/admin/products' },
  ];

  const colorMap: Record<string, string> = {
    indigo: 'bg-indigo-100 text-indigo-600',
    green: 'bg-green-100 text-green-600',
    amber: 'bg-amber-100 text-amber-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  const statusBadge: Record<string, string> = {
    CONFIRMEE: 'bg-gray-100 text-gray-600', EN_PREPARATION: 'bg-amber-100 text-amber-700',
    EXPEDIEE: 'bg-blue-100 text-blue-700', LIVREE: 'bg-green-100 text-green-700', ANNULEE: 'bg-red-100 text-red-700',
  };
  const statusLabel: Record<string, string> = {
    CONFIRMEE: 'Confirmée', EN_PREPARATION: 'En préparation', EXPEDIEE: 'Expédiée', LIVREE: 'Livrée', ANNULEE: 'Annulée',
  };

  const barData = [45, 70, 55, 85, 60, 95, 75, 80, 65, 90, 78, 88];
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  const monthsShort = ['J','F','M','A','M','J','J','A','S','O','N','D'];

  return (
    <div className="min-h-screen" style={{ background: '#f8f9fb' }}>
      <AdminSidebar />
      <TopHeader brand="Control Center" />

      <main className="nx-main">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Dashboard Admin</h1>
            <p className="text-gray-500 text-sm mt-0.5">Vue d'ensemble de la plateforme</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['week', 'month', 'year'] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  period === p
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p === 'week' ? 'Semaine' : p === 'month' ? 'Mois' : 'Année'}
              </button>
            ))}
            <button
              onClick={load}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-gray-600 transition-colors"
            >
              {loading ? <Loader2 size={14} className="nx-spin" /> : <RefreshCw size={14} />}
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5 nx-grid-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
            : statCards.map(({ label, value, change, up, icon: Icon, color, path }) => (
                <button
                  key={label}
                  onClick={() => navigate(path)}
                  className="nx-card nx-stat-card p-4 text-left w-full"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
                      <Icon size={17} />
                    </div>
                    <span className={`text-xs font-semibold flex items-center gap-0.5 ${up ? 'text-green-600' : 'text-red-500'}`}>
                      {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </button>
              ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4 nx-grid-3">
          {/* Revenue bar chart */}
          <div className="nx-card p-5 lg:col-span-2 nx-col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-900 text-sm">Évolution du chiffre d'affaires</h2>
            </div>
            <div className="flex items-end justify-between gap-1.5 h-40">
              {barData.map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group min-w-0">
                  <div
                    className="nx-bar w-full"
                    style={{ height: `${h}%` }}
                    title={`${months[i]}: ${Math.round(h * 120)}k €`}
                  >
                    <div className="nx-bar-tooltip">{Math.round(h * 120)}k €</div>
                  </div>
                  <span className="text-[9px] text-gray-400 hidden sm:block">{monthsShort[i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* KPI panel */}
          <div className="nx-card p-5">
            <h2 className="font-bold text-gray-900 text-sm mb-4">Indicateurs clés</h2>
            <div className="space-y-3">
              {[
                { label: 'Panier moyen', value: stats.orders > 0 ? `${Math.round(stats.revenue / stats.orders).toLocaleString('fr-FR')} €` : '—', ok: true },
                { label: 'Produits actifs', value: loading ? '—' : stats.products.toString(), ok: true },
                { label: 'Taux de retour', value: '3.2%', ok: false },
                { label: 'Satisfaction', value: '94.7%', ok: true },
              ].map(({ label, value, ok }) => (
                <div key={label} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
                  <span className="text-sm text-gray-600">{label}</span>
                  <span className={`text-sm font-bold ${ok ? 'text-gray-900' : 'text-red-500'}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent orders */}
        <div className="nx-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 text-sm">Dernières commandes</h2>
            <button
              onClick={() => navigate('/admin/orders')}
              className="text-sm text-indigo-600 font-medium flex items-center gap-1 hover:underline"
            >
              Tout voir <ArrowUpRight size={13} />
            </button>
          </div>

          {/* Table desktop */}
          <div className="nx-table-wrap nx-hide-mobile" style={{ display: 'block' }}>
            <table className="nx-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Client</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <td key={j}><div className="nx-skeleton h-4 w-full" /></td>
                        ))}
                      </tr>
                    ))
                  : recentOrders.length === 0
                    ? <tr><td colSpan={5} className="py-10 text-center text-sm text-gray-400">Aucune commande récente</td></tr>
                    : recentOrders.map(o => (
                        <tr key={o.id}>
                          <td className="font-semibold text-indigo-600">{o.reference}</td>
                          <td className="text-gray-700">{o.utilisateur ? `${o.utilisateur.prenom} ${o.utilisateur.nom}` : '—'}</td>
                          <td className="font-bold text-gray-900">{o.montantTotal.toLocaleString('fr-FR')} €</td>
                          <td>
                            <span className={`nx-badge ${statusBadge[o.statut] ?? 'bg-gray-100 text-gray-500'}`}>
                              {statusLabel[o.statut] ?? o.statut}
                            </span>
                          </td>
                          <td className="text-gray-500 text-xs">
                            {new Date(o.dateCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                          </td>
                        </tr>
                      ))}
              </tbody>
            </table>
          </div>

          {/* Cards mobile */}
          <div className="p-3 space-y-2" style={{ display: 'none' }} id="orders-mobile">
            {recentOrders.map(o => (
              <div key={o.id} className="border border-gray-100 rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-indigo-600">{o.reference}</span>
                  <span className={`nx-badge ${statusBadge[o.statut] ?? 'bg-gray-100 text-gray-500'}`}>
                    {statusLabel[o.statut] ?? o.statut}
                  </span>
                </div>
                <div className="text-xs text-gray-500">{o.utilisateur ? `${o.utilisateur.prenom} ${o.utilisateur.nom}` : '—'}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold">{o.montantTotal.toLocaleString('fr-FR')} €</span>
                  <span className="text-xs text-gray-400">
                    {new Date(o.dateCommande).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
