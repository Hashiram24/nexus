import { Home, Grid, ShoppingCart, User, Bell, ClipboardList } from 'lucide-react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useNotifStore } from '@/store/notifStore';

const navItems = [
  { icon: Home, label: 'Accueil', path: '/home' },
  { icon: Grid, label: 'Catalogue', path: '/catalogue' },
  { icon: ClipboardList, label: 'Mes commandes', path: '/orders' },
  { icon: Bell, label: 'Notifications', path: '/notifications' },
  { icon: ShoppingCart, label: 'Panier', path: '/cart' },
  { icon: User, label: 'Profil', path: '/profile' },
];

export default function MarketplaceSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const totalItems = useCartStore((s) => s.totalItems());
  const { unreadCount } = useNotifStore();
  const initials = user ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase() : '??';

  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-44 bg-white border-r border-gray-200 flex-col z-30 shadow-sm">
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center"><span className="text-white font-bold text-xs">N</span></div>
            <div><div className="text-indigo-600 font-bold text-sm leading-tight">Nexus</div><div className="text-gray-400 text-[10px]">Marketplace</div></div>
          </div>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = location.pathname.startsWith(path) && (path !== '/home' || location.pathname === '/home');
            const badge = label === 'Panier' ? totalItems : label === 'Notifications' ? unreadCount : 0;
            return <Link key={label} to={path} className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              <Icon size={17} className="flex-shrink-0" /><span className="truncate">{label}</span>
              {badge > 0 && <span className={`ml-auto text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0 ${active ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'}`}>{badge > 9 ? '9+' : badge}</span>}
            </Link>;
          })}
        </nav>
        <div className="p-3 border-t border-gray-100">
          <button onClick={() => navigate('/profile')} className="w-full flex items-center gap-2.5 hover:bg-gray-50 rounded-xl p-2.5 transition-colors group">
            <div className="relative flex-shrink-0"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold text-xs shadow-sm">{initials}</div><span className="absolute bottom-0 right-0 w-2 h-2 bg-green-400 border-2 border-white rounded-full" /></div>
            <div className="text-left min-w-0"><div className="text-xs font-semibold text-gray-800 truncate group-hover:text-indigo-600">{user ? `${user.prenom} ${user.nom}` : 'Invité'}</div><div className="text-[10px] text-gray-400 truncate">{user?.email ?? ''}</div></div>
          </button>
        </div>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur border-t border-gray-200 z-50 flex items-center justify-around px-1 shadow-[0_-4px_18px_rgba(0,0,0,0.06)]">
        {navItems.slice(0, 5).map(({ icon: Icon, label, path }) => {
          const active = location.pathname.startsWith(path) && (path !== '/home' || location.pathname === '/home');
          const badge = label === 'Panier' ? totalItems : label === 'Notifications' ? unreadCount : 0;
          return <Link key={label} to={path} aria-label={label} className={`relative flex flex-col items-center justify-center gap-0.5 min-w-14 h-14 rounded-xl ${active ? 'text-indigo-600' : 'text-gray-500'}`}>
            <Icon size={19} /><span className="text-[9px] font-medium">{label === 'Mes commandes' ? 'Commandes' : label}</span>
            {badge > 0 && <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-indigo-600 text-white text-[8px] font-bold flex items-center justify-center">{badge > 9 ? '9+' : badge}</span>}
          </Link>;
        })}
      </nav>
    </>
  );
}
