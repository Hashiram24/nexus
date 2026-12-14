import { Home, Grid, ShoppingCart, User, Bell, ClipboardList, Truck, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useNotifStore } from '@/store/notifStore';

const navItems = [
  { icon: Home, label: 'Accueil', path: '/home' },
  { icon: Grid, label: 'Catalogue', path: '/catalogue' },
  { icon: ClipboardList, label: 'Mes commandes', path: '/orders' },
  { icon: Truck, label: 'Suivi livraison', path: '/order-tracking' },
  { icon: Bell, label: 'Notifications', path: '/notifications' },
  { icon: ShoppingCart, label: 'Panier', path: '/cart' },
  { icon: User, label: 'Profil', path: '/profile' },
];

export default function MarketplaceSidebar() {
  const [open,setOpen]=useState(false); const navigate=useNavigate(); const location=useLocation(); const {user}=useAuthStore(); const totalItems=useCartStore(s=>s.totalItems()); const {unreadCount}=useNotifStore();
  const active=(path:string)=>location.pathname.startsWith(path)&&(path!=='/home'||location.pathname==='/home');
  const Nav=({mobile=false}:{mobile?:boolean})=><nav className={`${mobile?'px-3 py-4':'flex-1 px-2 py-3'} space-y-1 overflow-y-auto`}>{navItems.map(({icon:Icon,label,path})=>{const badge=label==='Panier'?totalItems:label==='Notifications'?unreadCount:0;return <Link key={path} to={path} onClick={()=>setOpen(false)} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium relative ${active(path)?'bg-indigo-600 text-white shadow-md':'text-gray-600 hover:bg-gray-50'}`}><Icon size={17}/><span className="truncate">{label}</span>{badge>0&&<span className={`ml-auto text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center ${active(path)?'bg-white text-indigo-600':'bg-indigo-600 text-white'}`}>{badge>9?'9+':badge}</span>}</Link>})}</nav>;
  return <>
    <button aria-label="Ouvrir le menu" onClick={()=>setOpen(true)} className="md:hidden fixed top-3 left-3 z-[70] w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center"><Menu size={19}/></button>
    <aside className="hidden md:flex fixed left-0 top-0 h-full w-44 bg-white border-r border-gray-200 flex-col z-30 shadow-sm"><div className="px-4 py-4 border-b border-gray-100"><div className="flex items-center gap-2"><div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center"><span className="text-white font-bold text-xs">N</span></div><div><div className="text-indigo-600 font-bold text-sm">Nexus</div><div className="text-gray-400 text-[10px]">Marketplace</div></div></div></div><Nav/><div className="p-3 border-t border-gray-100"><button onClick={()=>navigate('/profile')} className="w-full text-left text-xs font-semibold text-gray-700">{user?`${user.prenom} ${user.nom}`:'Invité'}</button></div></aside>
    {open&&<div className="md:hidden fixed inset-0 z-[60] bg-black/30" onClick={()=>setOpen(false)}/>}<aside className={`md:hidden fixed top-0 left-0 bottom-0 z-[65] w-[min(86vw,320px)] bg-white shadow-2xl transition-transform duration-200 ${open?'translate-x-0':'-translate-x-full'}`}><div className="px-5 py-5 border-b flex items-center justify-between"><div><div className="text-indigo-600 font-bold text-lg">NexusMarket</div><div className="text-xs text-gray-400">Espace client</div></div><button onClick={()=>setOpen(false)}><X/></button></div><Nav mobile/></aside>
  </>;
}
