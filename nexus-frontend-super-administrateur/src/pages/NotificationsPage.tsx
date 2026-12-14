import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, Trash2, Info, AlertTriangle, ShoppingCart, UserCheck } from 'lucide-react';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import { Skeleton } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import notificationService from '@/api/notificationService';
import { useNotifStore } from '@/store/notifStore';
import { toast } from '@/utils/toast';
import type { Notification, Page } from '@/types';

const typeIcons: Record<string, typeof Info> = { INFO: Info, WARNING: AlertTriangle, COMMANDE: ShoppingCart, INSCRIPTION: UserCheck };
const typeBg: Record<string, string> = { INFO: 'bg-blue-100', WARNING: 'bg-amber-100', COMMANDE: 'bg-green-100', INSCRIPTION: 'bg-purple-100' };
const typeText: Record<string, string> = { INFO: 'text-blue-600', WARNING: 'text-amber-600', COMMANDE: 'text-green-600', INSCRIPTION: 'text-purple-600' };

export default function NotificationsPage() {
  const [data, setData] = useState<Page<Notification> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const { markAllRead, setUnreadCount } = useNotifStore();

  const load = async (p = page) => {
    setLoading(true);
    try {
      const res = await notificationService.getAll({ page: p, size: 15 });
      setData(res);
    } catch {
      toast.error('Erreur lors du chargement des notifications');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllAsRead();
      markAllRead();
      setUnreadCount(0);
      toast.success('Toutes les notifications marquées comme lues');
      load();
    } catch { toast.error('Erreur'); }
  };

  const handleMarkOne = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      load();
    } catch {}
  };

  const handleDelete = async (id: number) => {
    try {
      await notificationService.delete(id);
      toast.info('Notification supprimée');
      load();
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-500 text-sm mt-0.5">Toutes vos alertes et mises à jour</p>
          </div>
          <button onClick={handleMarkAll} className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors text-gray-600">
            <CheckCheck size={14} /> Tout marquer comme lu
          </button>
        </div>

        <div className="space-y-2.5">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4 animate-pulse">
                <div className="w-10 h-10 bg-gray-200 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))
          ) : !data || data.content.length === 0 ? (
            <EmptyState icon={<Bell size={28} />} title="Aucune notification" description="Vous êtes à jour — aucune notification en attente." />
          ) : (
            data.content.map(notif => {
              const Icon = typeIcons[notif.type ?? 'INFO'] ?? Info;
              const bg = typeBg[notif.type ?? 'INFO'] ?? 'bg-blue-100';
              const text = typeText[notif.type ?? 'INFO'] ?? 'text-blue-600';
              return (
                <div key={notif.id} className={`bg-white border rounded-2xl p-4 flex items-start gap-4 hover:shadow-sm transition-shadow ${!notif.lu ? 'border-indigo-200 bg-indigo-50/30' : 'border-gray-200'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
                    <Icon size={18} className={text} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className={`text-sm font-semibold ${notif.lu ? 'text-gray-700' : 'text-gray-900'}`}>{notif.titre ?? notif.message}</p>
                      {!notif.lu && <span className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0" />}
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-1">{notif.message}</p>
                    <p className="text-xs text-gray-400">{new Date(notif.dateCreation).toLocaleString('fr-FR')}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {!notif.lu && (
                      <button onClick={() => handleMarkOne(notif.id)} className="p-1.5 hover:bg-green-50 rounded-lg transition-colors" title="Marquer comme lu">
                        <Check size={14} className="text-green-500" />
                      </button>
                    )}
                    <button onClick={() => handleDelete(notif.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Supprimer">
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="bg-white border border-gray-200 rounded-2xl mt-4">
            <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={15} onPageChange={p => { setPage(p); load(p); }} />
          </div>
        )}
      </div>
    </div>
  );
}
