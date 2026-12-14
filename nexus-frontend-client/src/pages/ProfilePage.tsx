import { useState, useEffect } from 'react';
import { Camera, Mail, Phone, Calendar, Shield, Bell, CreditCard, LogOut, Check, Loader2, Lock } from 'lucide-react';
import MarketplaceSidebar from '@/components/MarketplaceSidebar';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import userService from '@/api/userService';
import { toast } from '@/utils/toast';
import type { User } from '@/types';

const tabs = ['Aperçu', 'Sécurité', 'Notifications'];

const roleLabel: Record<string, string> = {
  ROLE_USER: 'Client', ROLE_PERSONNEL: 'Personnel', ROLE_ADMIN: 'Administrateur', ROLE_SUPER_ADMIN: 'Super Admin',
};

export default function ProfilePage() {
  const { logout } = useAuth();
  const { user: storeUser, setAuth, tokens } = useAuthStore();
  const [activeTab, setActiveTab] = useState('Aperçu');
  const [user, setUser] = useState<User | null>(storeUser);
  const [avatar, setAvatar] = useState('');
  const [loadingUser, setLoadingUser] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [form, setForm] = useState({ prenom: storeUser?.prenom ?? '', nom: storeUser?.nom ?? '', telephone: storeUser?.telephone ?? '' });
  const [pwdForm, setPwdForm] = useState({ ancien: '', nouveau: '', confirm: '' });
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      setLoadingUser(true);
      try {
        const me = await userService.getMe();
        setUser(me);
        setForm({ prenom: me.prenom, nom: me.nom, telephone: me.telephone ?? '' });
        if (tokens) setAuth(me, tokens);
      } catch {} finally { setLoadingUser(false); }
    };
    load();
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { const url = URL.createObjectURL(file); setAvatar(url); toast.info('Avatar mis à jour localement'); }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const updated = await userService.updateMe({ prenom: form.prenom, nom: form.nom, telephone: form.telephone || undefined });
      setUser(updated);
      if (tokens) setAuth(updated, tokens);
      toast.success('Profil mis à jour !');
    } catch { toast.error('Erreur lors de la mise à jour'); }
    finally { setSavingProfile(false); }
  };

  const handleSavePwd = async () => {
    const e: Record<string, string> = {};
    if (!pwdForm.ancien) e.ancien = 'Requis';
    if (!pwdForm.nouveau || pwdForm.nouveau.length < 8) e.nouveau = 'Min. 8 caractères';
    if (pwdForm.nouveau !== pwdForm.confirm) e.confirm = 'Les mots de passe ne correspondent pas';
    setPwdErrors(e);
    if (Object.keys(e).length > 0) return;
    setSavingPwd(true);
    try {
      await userService.updatePassword({ ancienMotDePasse: pwdForm.ancien, nouveauMotDePasse: pwdForm.nouveau });
      toast.success('Mot de passe mis à jour !');
      setPwdForm({ ancien: '', nouveau: '', confirm: '' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Mot de passe actuel incorrect';
      toast.error(msg);
    } finally { setSavingPwd(false); }
  };

  const initials = user ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase() : '??';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <MarketplaceSidebar />
      <div className="md:ml-44 flex-1 min-w-0 pt-16 px-4 pb-6 md:p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-0.5">Mon Profil</h1>
        <p className="text-gray-500 text-sm mb-6">Gérez vos informations personnelles</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Left card */}
          <div>
            <div className="bg-white border border-gray-200 rounded-2xl p-5 text-center">
              <div className="relative inline-block mb-3">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-indigo-400 to-purple-500 ring-4 ring-white shadow-lg mx-auto flex items-center justify-center">
                  {avatar ? (
                    <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-2xl font-bold">{initials}</span>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-indigo-700 transition-colors ring-2 ring-white">
                  <Camera size={13} className="text-white" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
              </div>
              {loadingUser ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-5 bg-gray-200 rounded mx-auto w-32" />
                  <div className="h-3 bg-gray-200 rounded mx-auto w-24" />
                </div>
              ) : (
                <>
                  <h2 className="font-bold text-gray-900">{user ? `${user.prenom} ${user.nom}` : '—'}</h2>
                  <p className="text-sm text-indigo-600 font-medium mb-0.5">{user ? roleLabel[user.role] ?? user.role : ''}</p>
                  <p className="text-xs text-gray-400 mb-3">{user?.email ?? ''}</p>
                  <div className="flex items-center justify-center gap-1.5 text-xs text-green-600 font-medium mb-4">
                    <Shield size={11} /> Compte {user?.actif ? 'actif' : 'inactif'}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 pt-3 border-t border-gray-100">
                    <Calendar size={11} />
                    Membre depuis {user ? new Date(user.dateCreation).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '—'}
                  </div>
                </>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-3 mt-3 space-y-0.5">
              {[
                { icon: Bell, label: 'Notifications', action: () => setActiveTab('Notifications') },
                { icon: CreditCard, label: 'Paiements' },
                { icon: LogOut, label: 'Se déconnecter', danger: true, action: () => logout() },
              ].map(({ icon: Icon, label, danger, action }) => (
                <button key={label} onClick={action}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${danger ? 'text-red-500 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Icon size={16} /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Right details */}
          <div className="sm:col-span-2">
            <div className="bg-white border border-gray-200 rounded-2xl">
              <div className="flex border-b border-gray-100 px-5">
                {tabs.map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`py-3.5 px-2 text-sm font-medium transition-colors mr-4 ${activeTab === tab ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {activeTab === 'Aperçu' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { icon: Mail, label: 'Email', value: user?.email },
                        { icon: Phone, label: 'Téléphone', value: user?.telephone ?? 'Non renseigné' },
                        { icon: Shield, label: 'Rôle', value: user ? roleLabel[user.role] ?? user.role : '—' },
                        { icon: Calendar, label: 'Inscription', value: user ? new Date(user.dateCreation).toLocaleDateString('fr-FR') : '—' },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                            <Icon size={14} className="text-indigo-500" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">{label}</p>
                            <p className="text-sm font-medium text-gray-900">{value ?? '—'}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                      <h3 className="text-sm font-bold text-gray-900 mb-3">Modifier mes informations</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Prénom</label>
                          <input value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Nom</label>
                          <input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Téléphone</label>
                          <input value={form.telephone} onChange={e => setForm({ ...form, telephone: e.target.value })} placeholder="+33 6 00 00 00 00"
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition" />
                        </div>
                      </div>
                      <button onClick={handleSaveProfile} disabled={savingProfile}
                        className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
                      >
                        {savingProfile ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        Enregistrer
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'Sécurité' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-3">Changer le mot de passe</h3>
                    {[
                      { key: 'ancien', label: 'Mot de passe actuel', ph: '••••••••' },
                      { key: 'nouveau', label: 'Nouveau mot de passe', ph: 'Min. 8 caractères' },
                      { key: 'confirm', label: 'Confirmer le nouveau', ph: '••••••••' },
                    ].map(({ key, label, ph }) => (
                      <div key={key}>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
                        <div className="relative">
                          <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input type="password" placeholder={ph}
                            value={pwdForm[key as keyof typeof pwdForm]}
                            onChange={e => { setPwdForm({ ...pwdForm, [key]: e.target.value }); setPwdErrors({ ...pwdErrors, [key]: '' }); }}
                            className={`w-full pl-9 pr-4 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${pwdErrors[key] ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                          />
                        </div>
                        {pwdErrors[key] && <p className="text-xs text-red-500 mt-0.5">{pwdErrors[key]}</p>}
                      </div>
                    ))}
                    <button onClick={handleSavePwd} disabled={savingPwd}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
                    >
                      {savingPwd ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                      Mettre à jour le mot de passe
                    </button>
                  </div>
                )}

                {activeTab === 'Notifications' && (
                  <div className="space-y-3">
                    {[
                      { label: 'Notifications par email', desc: 'Recevoir des emails pour les événements importants', enabled: true },
                      { label: 'Alertes de commande', desc: 'Être notifié à chaque changement de statut', enabled: true },
                      { label: 'Promotions et offres', desc: 'Recevoir nos offres spéciales', enabled: false },
                      { label: 'Mises à jour produit', desc: 'Nouveaux produits disponibles', enabled: false },
                    ].map((n, i) => {
                      const [on, setOn] = useState(n.enabled);
                      return (
                        <div key={n.label} className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{n.label}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{n.desc}</p>
                          </div>
                          <button onClick={() => { setOn(!on); toast.success(`Préférence ${!on ? 'activée' : 'désactivée'}`); }}
                            className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${on ? 'bg-indigo-600' : 'bg-gray-300'}`}
                          >
                            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${on ? 'right-0.5' : 'left-0.5'}`} />
                          </button>
                        </div>
                      );
                    })}
                    <button onClick={() => toast.success('Préférences de notification sauvegardées !')}
                      className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
                    >
                      <Check size={14} /> Sauvegarder
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
