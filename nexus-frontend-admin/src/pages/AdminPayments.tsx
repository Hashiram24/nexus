import { Download, Eye, TrendingUp, TrendingDown, DollarSign, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';

const stats = [
  { label: 'Total encaissé', value: '€1.18M', change: 'ce mois', up: true, icon: DollarSign, color: 'indigo' },
  { label: 'Transactions réussies', value: '8 201', change: '+15.3%', up: true, icon: CheckCircle, color: 'green' },
  { label: 'Échecs paiement', value: '272', change: '-3.1%', up: false, icon: XCircle, color: 'red' },
  { label: 'Remboursements', value: '€23 400', change: '18 remb.', up: false, icon: RotateCcw, color: 'amber' },
];
const colorMap: Record<string, string> = {
  indigo: 'bg-indigo-100 text-indigo-600', green: 'bg-green-100 text-green-600',
  red: 'bg-red-100 text-red-600', amber: 'bg-amber-100 text-amber-600',
};
const methods = [
  { name: 'Stripe', logo: 'S', bg: 'bg-purple-600', transactions: '8 103', amount: '€885 400', percent: 75 },
  { name: 'CinetPay', logo: 'CP', bg: 'bg-orange-500', transactions: '370', amount: '€294 600', percent: 25 },
];
const progressBg: Record<string, string> = { 'bg-purple-600': 'bg-purple-500', 'bg-orange-500': 'bg-orange-400' };
const transactions = [
  { id: 'TXN-92047', order: '#NEX-8847', customer: 'Tech Solutions Inc', method: 'Stripe', amount: '€7 947', date: '24 Jul 2026', status: 'Réussi' },
  { id: 'TXN-92046', order: '#NEX-8846', customer: 'Cloud Systems Ltd', method: 'Stripe', amount: '€1 249', date: '23 Jul 2026', status: 'Réussi' },
  { id: 'TXN-92045', order: '#NEX-8845', customer: 'DataFlow Corp', method: 'CinetPay', amount: '€4 090', date: '22 Jul 2026', status: 'En attente' },
  { id: 'TXN-92044', order: '#NEX-8844', customer: 'Nexus Industries', method: 'Stripe', amount: '€780', date: '21 Jul 2026', status: 'Réussi' },
  { id: 'TXN-92043', order: '#NEX-8843', customer: 'Global Tech SA', method: 'Stripe', amount: '€9 200', date: '20 Jul 2026', status: 'Réussi' },
  { id: 'TXN-92042', order: '#NEX-8842', customer: 'Alpha Systems', method: 'CinetPay', amount: '€3 200', date: '18 Jul 2026', status: 'Échoué' },
  { id: 'TXN-92041', order: '#NEX-8841', customer: 'Beta Industries', method: 'Stripe', amount: '€1 890', date: '17 Jul 2026', status: 'Réussi' },
  { id: 'TXN-92040', order: '#NEX-8840', customer: 'Gamma Corp', method: 'CinetPay', amount: '€5 640', date: '15 Jul 2026', status: 'Remboursé' },
  { id: 'TXN-92039', order: '#NEX-8839', customer: 'Delta SA', method: 'Stripe', amount: '€2 499', date: '14 Jul 2026', status: 'Réussi' },
  { id: 'TXN-92038', order: '#NEX-8838', customer: 'Epsilon Ltd', method: 'CinetPay', amount: '€890', date: '13 Jul 2026', status: 'En attente' },
];
const statusBadge: Record<string, string> = {
  'Réussi': 'bg-green-100 text-green-700', 'En attente': 'bg-amber-100 text-amber-700',
  'Échoué': 'bg-red-100 text-red-700', 'Remboursé': 'bg-blue-100 text-blue-700',
};
const methodBadge: Record<string, string> = { 'Stripe': 'bg-purple-100 text-purple-700', 'CinetPay': 'bg-orange-100 text-orange-700' };

export default function AdminPayments() {
  return (
    <div className="min-h-screen" style={{ background: '#f8f9fb' }}>
      <AdminSidebar />
      <TopHeader brand="Control Center" />
      <main className="nx-main">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Gestion des Paiements</h1>
            <p className="text-gray-500 text-sm mt-0.5">Suivi des transactions Stripe & CinetPay</p>
          </div>
          <button className="nx-btn nx-btn-primary self-start sm:self-auto">
            <Download size={15} /> Exporter
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {stats.map(({ label, value, change, up, icon: Icon, color }) => (
            <div key={label} className="nx-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
                  <Icon size={17} />
                </div>
                <span className={`text-xs font-semibold flex items-center gap-0.5 ${up ? 'text-green-600' : 'text-red-500'}`}>
                  {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {change}
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Payment methods */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          {methods.map(m => (
            <div key={m.name} className="nx-card p-5">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-11 h-11 ${m.bg} rounded-xl flex items-center justify-center text-white font-bold text-base shadow-sm flex-shrink-0`}>
                  {m.logo}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">{m.name}</h2>
                  <p className="text-xs text-gray-500">{m.transactions} transactions</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl font-bold text-gray-900">{m.amount}</span>
                <span className="text-sm text-gray-500 font-medium">{m.percent}%</span>
              </div>
              <div className="nx-progress">
                <div className={`nx-progress-fill ${progressBg[m.bg] ?? m.bg}`} style={{ width: `${m.percent}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Transactions table */}
        <div className="nx-card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 text-sm">Transactions récentes</h2>
          </div>
          <div className="nx-table-wrap">
            <table className="nx-table">
              <thead>
                <tr>
                  <th>ID Transaction</th>
                  <th>Commande</th>
                  <th className="nx-hide-mobile">Client</th>
                  <th>Méthode</th>
                  <th>Montant</th>
                  <th className="nx-hide-mobile">Date</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id}>
                    <td className="font-medium text-gray-700 text-xs">{t.id}</td>
                    <td className="font-semibold text-indigo-600">{t.order}</td>
                    <td className="text-gray-700 nx-hide-mobile">{t.customer}</td>
                    <td>
                      <span className={`nx-badge ${methodBadge[t.method]}`}>{t.method}</span>
                    </td>
                    <td className="font-bold text-gray-900">{t.amount}</td>
                    <td className="text-gray-500 text-xs nx-hide-mobile">{t.date}</td>
                    <td>
                      <span className={`nx-badge ${statusBadge[t.status]}`}>{t.status}</span>
                    </td>
                    <td>
                      <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                        <Eye size={15} className="text-gray-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
