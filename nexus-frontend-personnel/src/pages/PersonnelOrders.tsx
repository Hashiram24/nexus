import { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Package, Truck, AlertTriangle } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';

const initial = [
  { id:'#NEX-8847', customer:'Tech Solutions Inc', address:'Yaoundé, Centre', status:'EN_PREPARATION', items:'2 produits', deadline:"Aujourd’hui" },
  { id:'#NEX-8846', customer:'Cloud Systems Ltd', address:'Douala, Littoral', status:'EXPEDIEE', items:'1 produit', deadline:"Aujourd’hui" },
  { id:'#NEX-8845', customer:'DataFlow Corp', address:'Bafoussam, Ouest', status:'EXPEDIEE', items:'3 produits', deadline:'Demain' },
];

export default function PersonnelOrders(){
  const [rows,setRows]=useState(initial);
  const setStatus=(id:string,status:string)=>setRows(v=>v.map(o=>o.id===id?{...o,status}:o));
  return <div className="min-h-screen bg-gray-50"><AdminSidebar /><TopHeader brand="Nexus Staff · Commandes"/><main className="md:ml-60 pt-14 p-4 md:p-6">
    <div className="mb-6"><h1 className="text-2xl font-bold">Commandes à traiter</h1><p className="text-sm text-gray-500 mt-1">Le Personnel prépare, expédie puis confirme la livraison lors de la remise physique au client.</p></div>
    <div className="grid sm:grid-cols-3 gap-4 mb-5">
      <div className="bg-white border rounded-2xl p-4"><Clock className="text-amber-600"/><div className="text-2xl font-bold mt-3">{rows.filter(r=>r.status==='EN_PREPARATION').length}</div><div className="text-xs text-gray-500">À préparer</div></div>
      <div className="bg-white border rounded-2xl p-4"><Truck className="text-blue-600"/><div className="text-2xl font-bold mt-3">{rows.filter(r=>r.status==='EXPEDIEE').length}</div><div className="text-xs text-gray-500">En livraison</div></div>
      <div className="bg-white border rounded-2xl p-4"><CheckCircle2 className="text-green-600"/><div className="text-2xl font-bold mt-3">{rows.filter(r=>r.status==='LIVREE').length}</div><div className="text-xs text-gray-500">Livrées</div></div>
    </div>
    <div className="space-y-4">{rows.map(o=><div key={o.id} className="bg-white border rounded-2xl p-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"><div className="flex items-start gap-3"><div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center"><Package size={18} className="text-indigo-600"/></div><div><div className="font-bold">{o.id}</div><div className="text-sm text-gray-700 mt-1">{o.customer}</div><div className="text-xs text-gray-400 flex items-center gap-1 mt-1"><MapPin size={12}/>{o.address}</div></div></div><div className="text-sm"><span className={`px-2.5 py-1 rounded-full text-xs ${o.status==='EN_PREPARATION'?'bg-amber-100 text-amber-700':o.status==='EXPEDIEE'?'bg-blue-100 text-blue-700':'bg-green-100 text-green-700'}`}>{o.status==='EN_PREPARATION'?'En préparation':o.status==='EXPEDIEE'?'En livraison':'Livrée'}</span><div className="text-xs text-gray-400 mt-2">{o.items} · {o.deadline}</div></div></div>
      <div className="flex flex-wrap gap-2 mt-4">{o.status==='EN_PREPARATION'&&<button onClick={()=>setStatus(o.id,'EXPEDIEE')} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold"><Truck size={15} className="inline mr-1"/>Marquer expédiée</button>}{o.status==='EXPEDIEE'&&<button onClick={()=>setStatus(o.id,'LIVREE')} className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-semibold"><CheckCircle2 size={15} className="inline mr-1"/>Confirmer la livraison</button>}{o.status==='LIVREE'&&<span className="px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-semibold"><CheckCircle2 size={15} className="inline mr-1"/>Livraison confirmée par le Personnel</span>}<button className="px-4 py-2 border rounded-xl text-sm"><AlertTriangle size={15} className="inline mr-1"/>Signaler un problème</button></div>
    </div>)}</div>
    <div className="mt-5 p-4 rounded-2xl bg-indigo-50 border border-indigo-100 text-sm text-indigo-900">Le client peut ensuite utiliser « J'ai reçu ma commande » comme confirmation complémentaire. Son clic n'est pas requis pour que le Personnel puisse enregistrer la livraison.</div>
  </main></div>;
}
