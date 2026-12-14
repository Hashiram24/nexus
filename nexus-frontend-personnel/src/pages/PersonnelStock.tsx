import { Search, Filter, Plus, Package, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';

const products = [
  { id: 'P001', name: 'Nexus DataNode V4', category: 'Serveur', stock: 47, min: 20, price: '2 499 €', status: 'En stock', trend: 'up' },
  { id: 'P002', name: 'ExpertBook Pro 15"', category: 'Poste', stock: 12, min: 15, price: '1 249 €', status: 'Faible', trend: 'down' },
  { id: 'P003', name: 'SecureShield Firewall X', category: 'Sécurité', stock: 89, min: 10, price: '3 200 €', status: 'En stock', trend: 'up' },
  { id: 'P004', name: 'CloudVault Pro Storage', category: 'Stockage', stock: 5, min: 8, price: '1 890 €', status: 'Critique', trend: 'down' },
  { id: 'P005', name: 'NexusSwitch 48-Port', category: 'Réseau', stock: 34, min: 12, price: '4 500 €', status: 'En stock', trend: 'up' },
  { id: 'P006', name: 'DataGuard Backup Suite', category: 'Sauvegarde', stock: 0, min: 5, price: '780 €', status: 'Rupture', trend: 'down' },
];

export default function PersonnelStock() {
  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <TopHeader brand="NexusSaaS Staff" />
      <div className="md:ml-60 mt-14 p-4 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Stocks</h1>
            <p className="text-gray-500 text-sm mt-1">Suivi en temps réel de votre inventaire</p>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors">
            <Plus size={16} /> Ajouter un produit
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-8">
          {[
            { label: 'Total Produits', value: '423', icon: Package, color: 'indigo' },
            { label: 'En stock', value: '389', icon: Package, color: 'green' },
            { label: 'Stock faible', value: '24', icon: AlertTriangle, color: 'amber' },
            { label: 'Ruptures', value: '10', icon: AlertTriangle, color: 'red' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-${color}-100`}>
                <Icon size={18} className={`text-${color}-600`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-auto">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="w-full sm:w-auto pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200" placeholder="Rechercher un produit..." />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50">
              <Filter size={14} className="text-gray-500" /> Filtrer
            </button>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <button className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-full font-medium">Tous</button>
            <button className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 rounded-full">En stock</button>
            <button className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 rounded-full">Faible</button>
            <button className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 rounded-full">Rupture</button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto"><table className="min-w-[680px] w-full">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="text-left px-6 py-3 font-semibold">Référence</th>
                <th className="text-left px-6 py-3 font-semibold">Produit</th>
                <th className="text-left px-6 py-3 font-semibold">Catégorie</th>
                <th className="text-left px-6 py-3 font-semibold">Stock</th>
                <th className="text-left px-6 py-3 font-semibold">Seuil min.</th>
                <th className="text-left px-6 py-3 font-semibold">Prix</th>
                <th className="text-left px-6 py-3 font-semibold">Tendance</th>
                <th className="text-left px-6 py-3 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-500">{p.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{p.category}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{p.stock}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{p.min}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{p.price}</td>
                  <td className="px-6 py-4">
                    {p.trend === 'up' ? <TrendingUp size={16} className="text-green-500" /> : <TrendingDown size={16} className="text-red-500" />}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      p.status === 'En stock' ? 'bg-green-100 text-green-700' :
                      p.status === 'Faible' ? 'bg-amber-100 text-amber-700' :
                      p.status === 'Critique' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
}
