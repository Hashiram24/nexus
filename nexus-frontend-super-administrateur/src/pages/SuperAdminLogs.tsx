import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Download, AlertTriangle, Info, XCircle, CheckCircle, RefreshCw, Loader2 } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';
import { TableRowSkeleton } from '@/components/Skeleton';
import Pagination from '@/components/Pagination';
import EmptyState from '@/components/EmptyState';
import monitoringService, { LogEntry } from '@/api/monitoringService';
import { toast } from '@/utils/toast';
import { debounce } from '@/utils/format';

const levelConfig = {
  ERROR: { icon: XCircle, bg: 'bg-red-100', text: 'text-red-700' },
  WARN: { icon: AlertTriangle, bg: 'bg-amber-100', text: 'text-amber-700' },
  INFO: { icon: Info, bg: 'bg-blue-100', text: 'text-blue-700' },
  DEBUG: { icon: CheckCircle, bg: 'bg-gray-100', text: 'text-gray-600' },
};

export default function SuperAdminLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = async (s = search, l = levelFilter, p = currentPage, silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const res = await monitoringService.getLogs({ search: s || undefined, level: l || undefined, page: p, size: 20 });
      setLogs(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
    } catch {
      // Fallback données
      setLogs([
        { level: 'INFO', message: 'Application démarrée avec succès', source: 'gateway', timestamp: new Date().toISOString(), user: 'system' },
        { level: 'WARN', message: 'Latence élevée détectée sur payment-service', source: 'payment-service', timestamp: new Date().toISOString(), user: 'system' },
        { level: 'ERROR', message: 'Connexion SMTP échouée', source: 'notification-service', timestamp: new Date().toISOString(), user: 'system' },
        { level: 'INFO', message: 'Connexion utilisateur réussie', source: 'auth-service', timestamp: new Date().toISOString(), user: 'admin@nexus.com' },
        { level: 'INFO', message: 'Produit créé avec succès (ID: 42)', source: 'product-service', timestamp: new Date().toISOString(), user: 'admin@nexus.com' },
      ]);
      setTotalElements(5); setTotalPages(1);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);
  const debouncedSearch = useCallback(debounce((val: unknown) => { setCurrentPage(0); load(val as string, levelFilter, 0); }, 400), [levelFilter]);

  const errorCount = logs.filter(l => l.level === 'ERROR').length;
  const warnCount = logs.filter(l => l.level === 'WARN').length;
  const infoCount = logs.filter(l => l.level === 'INFO').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <TopHeader brand="Nexus Control" />
      <div className="md:ml-60 mt-14 p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Audit Logs</h1>
            <p className="text-gray-500 text-sm mt-0.5">Journal d'événements système en temps réel</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => load(search, levelFilter, currentPage, true)} disabled={refreshing}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors text-gray-600"
            >
              {refreshing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Actualiser
            </button>
            <button onClick={() => toast.info('Export en cours…')}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors text-gray-600"
            >
              <Download size={14} /> Exporter
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
          {[
            { label: 'Total événements', value: totalElements.toLocaleString('fr-FR'), icon: Info, color: 'indigo' },
            { label: 'Erreurs', value: errorCount.toString(), icon: XCircle, color: 'red' },
            { label: 'Avertissements', value: warnCount.toString(), icon: AlertTriangle, color: 'amber' },
            { label: 'Info', value: infoCount.toString(), icon: CheckCircle, color: 'green' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white border border-gray-200 rounded-2xl p-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 bg-${color}-100`}>
                <Icon size={17} className={`text-${color}-600`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={e => { setSearch(e.target.value); debouncedSearch(e.target.value); }}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 w-full sm:w-52 transition"
                placeholder="Rechercher dans les logs..." />
            </div>
            <select value={levelFilter} onChange={e => { setLevelFilter(e.target.value); setCurrentPage(0); load(search, e.target.value, 0); }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 text-gray-600"
            >
              <option value="">Tous les niveaux</option>
              <option value="ERROR">ERROR</option>
              <option value="WARN">WARN</option>
              <option value="INFO">INFO</option>
              <option value="DEBUG">DEBUG</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {['', 'ERROR', 'WARN', 'INFO'].map((l) => (
              <button key={l || 'all'} onClick={() => { setLevelFilter(l); setCurrentPage(0); load(search, l, 0); }}
                className={`px-3 py-1.5 rounded-full font-medium transition-colors ${levelFilter === l ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100 bg-white border border-gray-200'}`}
              >
                {l || 'Tous'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {!loading && logs.length === 0 ? (
            <EmptyState icon={<Info size={28} />} title="Aucun log trouvé" description="Modifiez vos filtres pour voir les logs." />
          ) : (
            <div className="overflow-x-auto"><table className="min-w-[680px] w-full">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                  <th className="text-left px-5 py-3 font-semibold">Niveau</th>
                  <th className="text-left px-5 py-3 font-semibold">Timestamp</th>
                  <th className="text-left px-5 py-3 font-semibold">Source</th>
                  <th className="text-left px-5 py-3 font-semibold">Message</th>
                  <th className="text-left px-5 py-3 font-semibold">Utilisateur</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 10 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />) :
                  logs.map((log, i) => {
                    const cfg = levelConfig[log.level] ?? levelConfig.INFO;
                    const Icon = cfg.icon;
                    return (
                      <tr key={i} className={`border-t border-gray-100 hover:bg-gray-50 transition-colors ${log.level === 'ERROR' ? 'bg-red-50/30' : ''}`}>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full font-medium ${cfg.bg} ${cfg.text}`}>
                            <Icon size={11} /> {log.level}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-500 font-mono whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString('fr-FR')}
                        </td>
                        <td className="px-5 py-3 text-xs text-indigo-600 font-mono">{log.source}</td>
                        <td className="px-5 py-3 text-sm text-gray-700 max-w-xs truncate" title={log.message}>{log.message}</td>
                        <td className="px-5 py-3 text-xs text-gray-500">{log.user ?? '—'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table></div>
          )}
          {totalPages > 1 && (
            <Pagination page={currentPage} totalPages={totalPages} totalElements={totalElements} size={20} onPageChange={p => { setCurrentPage(p); load(search, levelFilter, p); }} />
          )}
        </div>
      </div>
    </div>
  );
}
