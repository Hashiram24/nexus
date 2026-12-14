import { Bell, Search, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useNotifStore } from '@/store/notifStore';
import { useState, useRef, useEffect } from 'react';

export default function TopHeader({ brand = 'Nexus Control' }: { brand?: string }) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { unreadCount } = useNotifStore();
  const [search, setSearch] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const initials = user
    ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()
    : 'A';

  return (
    <header className="nx-header gap-3 px-4 md:px-5">
      {/* Brand */}
      <span className="font-bold text-indigo-600 text-sm whitespace-nowrap hidden sm:block">
        {brand}
      </span>

      {/* Search */}
      <div className="flex-1 max-w-xs sm:max-w-sm hidden md:block">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            ref={ref}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="nx-input pl-9 pr-12 py-2 text-sm"
            placeholder="Recherche… (Ctrl K)"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Actions */}
      <div className="ml-auto flex items-center gap-1">
        {/* Notifications */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Notifications"
        >
          <Bell size={18} className="text-gray-500" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(v => !v)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold text-gray-800 leading-tight max-w-[100px] truncate">
                {user ? `${user.prenom} ${user.nom}` : 'Admin'}
              </div>
              <div className="text-[10px] text-gray-400 leading-tight">Administrateur</div>
            </div>
            <ChevronDown size={13} className="text-gray-400 hidden md:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50">
              <button
                onClick={() => { navigate('/profile'); setProfileOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Mon profil
              </button>
              <button
                onClick={() => { navigate('/admin/settings'); setProfileOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Paramètres
              </button>
              <div className="border-t border-gray-100 my-1" />
              <button
                onClick={() => { navigate('/notifications'); setProfileOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Notifications
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
