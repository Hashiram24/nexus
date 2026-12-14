import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Plus, Edit, Trash2, Package, Upload, X, Loader2, Image } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import TopHeader from '@/components/TopHeader';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { ProductCardSkeleton, StatCardSkeleton } from '@/components/Skeleton';
import Pagination from '@/components/Pagination';
import EmptyState from '@/components/EmptyState';
import productService from '@/api/productService';
import { toast } from '@/utils/toast';
import { debounce } from '@/utils/format';
import type { Produit, Categorie, Page } from '@/types';

interface ProductForm {
  nom: string; description: string; prix: string; stock: string; idCategorie: string; imageUrl: string;
}
const emptyForm: ProductForm = { nom: '', description: '', prix: '', stock: '', idCategorie: '', imageUrl: '' };

export default function AdminProducts() {
  const [data, setData] = useState<Page<Produit> | null>(null);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [stats, setStats] = useState({ total: 0, publie: 0, brouillon: 0, archive: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [activeFilter, setActiveFilter] = useState<'all' | 'actif' | 'inactif'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Produit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Produit | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<ProductForm>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedProductForImage, setSelectedProductForImage] = useState<number | null>(null);

  const load = async (s = search, p = page, f = activeFilter) => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        productService.getAll({ search: s || undefined, actif: f === 'all' ? undefined : f === 'actif', page: p, size: 9 }),
        productService.getCategories(),
      ]);
      setData(prods);
      setCategories(cats);
    } catch { toast.error('Erreur de chargement'); }
    finally { setLoading(false); }
  };

  const loadStats = async () => {
    try { const s = await productService.getStats(); setStats(s); } catch {}
  };

  useEffect(() => { load(); loadStats(); }, []);

  const debouncedSearch = useCallback(debounce((val: unknown) => { setPage(0); load(val as string, 0, activeFilter); }, 400), [activeFilter]);

  const openCreate = () => { setEditProduct(null); setForm(emptyForm); setImagePreview(''); setFormErrors({}); setModalOpen(true); };
  const openEdit = (p: Produit) => {
    setEditProduct(p);
    setForm({ nom: p.nom, description: p.description, prix: p.prix.toString(), stock: p.stock.toString(), idCategorie: p.categorie.id.toString(), imageUrl: p.imageUrl ?? '' });
    setImagePreview(p.imageUrl ?? '');
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e: Partial<ProductForm> = {};
    if (!form.nom.trim()) e.nom = 'Nom requis';
    if (!form.prix || isNaN(parseFloat(form.prix)) || parseFloat(form.prix) <= 0) e.prix = 'Prix invalide';
    if (!form.stock || isNaN(parseInt(form.stock)) || parseInt(form.stock) < 0) e.stock = 'Stock invalide';
    if (!form.idCategorie) e.idCategorie = 'Catégorie requise';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { nom: form.nom.trim(), description: form.description.trim(), prix: parseFloat(form.prix), stock: parseInt(form.stock), idCategorie: parseInt(form.idCategorie), imageUrl: form.imageUrl || undefined };
      if (editProduct) {
        await productService.update(editProduct.id, payload);
        toast.success('Produit mis à jour !');
      } else {
        await productService.create(payload);
        toast.success('Produit créé !');
      }
      setModalOpen(false);
      load();
      loadStats();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur lors de la sauvegarde';
      toast.error(msg);
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productService.delete(deleteTarget.id);
      toast.success('Produit supprimé');
      setDeleteTarget(null);
      load();
      loadStats();
    } catch { toast.error('Impossible de supprimer ce produit'); }
    finally { setDeleting(false); }
  };

  const handleImageUpload = async (file: File, productId: number) => {
    setUploadingImage(true);
    try {
      const res = await productService.uploadImage(productId, file);
      const preview = URL.createObjectURL(file);
      setImagePreview(preview);
      setForm(f => ({ ...f, imageUrl: res.imageUrl }));
      toast.success('Image mise à jour !');
    } catch { toast.error('Erreur lors de l\'upload de l\'image'); }
    finally { setUploadingImage(false); }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Fichier image requis'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image trop lourde (max 5 Mo)'); return; }
    const preview = URL.createObjectURL(file);
    setImagePreview(preview);
    if (editProduct) {
      handleImageUpload(file, editProduct.id);
    } else {
      setForm(f => ({ ...f, imageUrl: preview }));
    }
  };

  const statCards = [
    { label: 'Total produits', value: stats.total, color: 'indigo' },
    { label: 'Publiés', value: stats.publie, color: 'green' },
    { label: 'Brouillons', value: stats.brouillon, color: 'amber' },
    { label: 'Archivés', value: stats.archive, color: 'gray' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <TopHeader brand="Control Center" />
      <div className="nx-main">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Gestion des produits</h1>
            <p className="text-gray-500 text-sm mt-0.5">Gérez votre catalogue de produits</p>
          </div>
          <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shadow-md shadow-indigo-200">
            <Plus size={16} /> Nouveau produit
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {loading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) :
            statCards.map(({ label, value, color }) => (
              <div key={label} className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 bg-${color}-100`}>
                  <Package size={17} className={`text-${color}-600`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{value.toLocaleString('fr-FR')}</p>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
              </div>
            ))}
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={e => { setSearch(e.target.value); debouncedSearch(e.target.value); }}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 w-48 transition"
                placeholder="Rechercher..." />
            </div>
          </div>
          <div className="flex gap-1.5 text-xs">
            {[['all', 'Tous'], ['actif', 'Actifs'], ['inactif', 'Inactifs']].map(([v, l]) => (
              <button key={v} onClick={() => { setActiveFilter(v as 'all' | 'actif' | 'inactif'); setPage(0); load(search, 0, v as 'all' | 'actif' | 'inactif'); }}
                className={`px-3 py-1.5 rounded-full font-medium transition-colors ${activeFilter === v ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100 bg-white border border-gray-200'}`}
              >{l}</button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-3 gap-4"><ProductCardSkeleton /><ProductCardSkeleton /><ProductCardSkeleton /></div>
        ) : !data || data.content.length === 0 ? (
          <EmptyState icon={<Package size={28} />} title="Aucun produit" description="Créez votre premier produit pour commencer."
            action={<button onClick={openCreate} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold">Créer un produit</button>}
          />
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4">
              {data.content.map(p => (
                <div key={p.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
                  <div className="relative h-40 bg-gray-50">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.nom} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-2">
                        <Image size={28} />
                        <span className="text-xs text-gray-400">Pas d'image</span>
                      </div>
                    )}
                    {/* Image upload overlay */}
                    <label className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors cursor-pointer opacity-0 group-hover:opacity-100">
                      <div className="flex flex-col items-center gap-1 text-white">
                        <Upload size={20} />
                        <span className="text-xs font-medium">Changer l'image</span>
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={async e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingImage(true);
                        try {
                          await productService.uploadImage(p.id, file);
                          toast.success('Image mise à jour !');
                          load();
                        } catch { toast.error('Erreur upload image'); }
                        finally { setUploadingImage(false); }
                      }} />
                    </label>
                    {uploadingImage && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 size={24} className="text-indigo-600 animate-spin" /></div>}
                    <span className={`absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full font-medium ${p.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.actif ? 'Actif' : 'Inactif'}
                    </span>
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button onClick={() => openEdit(p)} className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center shadow hover:scale-110 hover:bg-indigo-50 transition-all">
                        <Edit size={13} className="text-indigo-500" />
                      </button>
                      <button onClick={() => setDeleteTarget(p)} className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center shadow hover:scale-110 hover:bg-red-50 transition-all">
                        <Trash2 size={13} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{p.categorie.nom}</p>
                    <h3 className="font-semibold text-gray-900 text-sm mb-1 truncate">{p.nom}</h3>
                    <p className="text-xs text-gray-500 mb-2 line-clamp-1">{p.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-700 font-bold">{p.prix.toLocaleString('fr-FR')} €</span>
                      <span className={`text-xs font-medium ${p.stock > 10 ? 'text-green-600' : p.stock > 0 ? 'text-amber-600' : 'text-red-500'}`}>
                        {p.stock === 0 ? 'Rupture' : `${p.stock} en stock`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl mt-4">
              <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={9} onPageChange={p => { setPage(p); load(search, p, activeFilter); }} />
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editProduct ? 'Modifier le produit' : 'Nouveau produit'} size="lg">
        <div className="space-y-4">
          {/* Image upload zone */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Image du produit</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-gray-50 hover:bg-indigo-50 group"
              style={{ minHeight: 120 }}
            >
              {uploadingImage ? (
                <Loader2 size={24} className="text-indigo-500 animate-spin" />
              ) : imagePreview ? (
                <div className="relative w-full">
                  <img src={imagePreview} alt="preview" className="w-full h-28 object-cover rounded-lg" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 rounded-lg transition-colors">
                    <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 flex items-center gap-1"><Upload size={14} /> Changer</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <Upload size={20} className="text-indigo-500" />
                  </div>
                  <p className="text-sm text-gray-500">Cliquez pour ajouter une image</p>
                  <p className="text-xs text-gray-400">PNG, JPG, WEBP — max 5 Mo</p>
                </>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nom <span className="text-red-400">*</span></label>
              <input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${formErrors.nom ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                placeholder="Ex: Nexus DataNode V4" />
              {formErrors.nom && <p className="text-xs text-red-500 mt-0.5">{formErrors.nom}</p>}
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition resize-none"
                placeholder="Description du produit…" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Prix (€) <span className="text-red-400">*</span></label>
              <input type="number" min="0" step="0.01" value={form.prix} onChange={e => setForm({ ...form, prix: e.target.value })}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${formErrors.prix ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                placeholder="0.00" />
              {formErrors.prix && <p className="text-xs text-red-500 mt-0.5">{formErrors.prix}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Stock <span className="text-red-400">*</span></label>
              <input type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${formErrors.stock ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
                placeholder="0" />
              {formErrors.stock && <p className="text-xs text-red-500 mt-0.5">{formErrors.stock}</p>}
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Catégorie <span className="text-red-400">*</span></label>
              <select value={form.idCategorie} onChange={e => setForm({ ...form, idCategorie: e.target.value })}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${formErrors.idCategorie ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-indigo-200'}`}
              >
                <option value="">-- Sélectionner --</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
              {formErrors.idCategorie && <p className="text-xs text-red-500 mt-0.5">{formErrors.idCategorie}</p>}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-gray-100">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors">
              Annuler
            </button>
            <button onClick={handleSave} disabled={saving}
              className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl transition-colors flex items-center gap-2"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editProduct ? 'Enregistrer' : 'Créer le produit'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Supprimer le produit"
        message={`Êtes-vous sûr de vouloir supprimer "${deleteTarget?.nom}" ? Cette action est irréversible.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
