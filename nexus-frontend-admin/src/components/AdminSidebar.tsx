import { LayoutDashboard, Package, ShoppingCart, UsersRound, ScrollText, CreditCard, Settings, LogOut, ShieldCheck, X, Menu } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';

const items = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
  { icon: ShoppingCart, label: 'Commandes', path: '/admin/orders' },
  { icon: CreditCard, label: 'Paiements', path: '/admin/payments' },
  { icon: Package, label: 'Produits', path: '/admin/products' },
  { icon: UsersRound, label: 'Comptes & accès', path: '/admin/accounts' },
  { icon: ScrollText, label: 'Traçabilité', path: '/admin/audit' },
  { icon: Settings, label: 'Paramètres', path: '/admin/settings' },
];

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const { logout } = useAuth();
  const { user } = useAuthStore();

  // Fermer le drawer quand la route change
  useEffect(() => { setOpen(false); }, [loc.pathname]);

  // Bloquer le scroll du body quand drawer ouvert
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const initials = user ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase() : 'A';

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-sm flex-shrink-0">
          <ShieldCheck size={17} className="text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-gray-900 text-sm leading-tight">Nexus Admin</div>
          <div className="text-[11px] text-gray-400 leading-tight">Back Office</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        <p className="px-3 pt-2 pb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Navigation</p>
        {items.map(({ icon: Icon, label, path }) => (
          <Link
            key={path}
            to={path}
            className={`nx-nav-item ${loc.pathname === path ? 'active' : ''}`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="p-3 border-t border-gray-100 space-y-1">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-gray-800 truncate">
              {user ? `${user.prenom} ${user.nom}` : 'Administrateur'}
            </div>
            <div className="text-[11px] text-gray-400 truncate">{user?.email ?? ''}</div>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="nx-nav-item w-full text-red-500 hover:bg-red-50"
        >
          <LogOut size={16} />
          <span>Déconnexion</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="nx-sidebar">
        <NavContent />
      </aside>

      {/* Hamburger mobile */}
      <button
        onClick={() => setOpen(true)}
        className="nx-hamburger"
        aria-label="Ouvrir le menu"
      >
        <Menu size={19} className="text-gray-600" />
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="nx-overlay"
          style={{ display: 'block' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer mobile */}
      <aside className={`nx-drawer ${open ? 'open' : ''}`}>
        <button
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
          aria-label="Fermer"
        >
          <X size={18} />
        </button>
        <NavContent />
      </aside>
    </>
  );
}
