import { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'wouter';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getProduct, adminUpdateProduct, getImageUrl } from '@/lib/api';
import { useLang } from '@/context/LanguageContext';
import { useCatalogSettings } from '@/context/CatalogSettingsContext';
import { adminProductCopy } from './adminProductCopy';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { lang, isRTL } = useLang();
  const { settings, loading: settingsLoading, error: settingsError, refresh } = useCatalogSettings();
  const copy = adminProductCopy[lang];
  const [form, setForm] = useState({ name: '', price: '', description: '', category: 'suits' });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) {
      setFetching(false);
        setError(lang === 'ar' ? 'إعداد Firebase Auth غير مكتمل.' : 'La configuration Firebase Auth est incomplète.');
        navigate('/admin/login');
      return;
    }
    const unsub = onAuthStateChanged(auth, async user => {
      if (!user) { navigate('/admin/login'); return; }
      try {
        const data = await getProduct(id!);
        setForm({ name: data.name, price: data.price, description: data.description || '', category: data.category });
        setSelectedSizes(Array.isArray(data.sizes) ? data.sizes : []);
        setSelectedColors(Array.isArray(data.colors) ? data.colors : []);
        const imgs = Array.isArray(data.images) && data.images.length > 0
          ? data.images
          : data.image_url ? [data.image_url] : [];
        setExistingImages(imgs);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : (lang === 'ar' ? 'تعذر تحميل المنتج.' : 'Impossible de charger le produit.'));
      } finally {
        setFetching(false);
      }
    });
    return () => unsub();
  }, [id, navigate, lang]);

  const toggleSize = (size: string) =>
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  const toggleColor = (colorId: string) =>
    setSelectedColors(prev => prev.includes(colorId) ? prev.filter(c => c !== colorId) : [...prev, colorId]);

  const removeExistingImage = (i: number) =>
    setExistingImages(prev => prev.filter((_, idx) => idx !== i));

  const handleNewImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setNewImageFiles(prev => [...prev, ...files]);
    setNewImagePreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
    e.target.value = '';
  };

  const removeNewImage = (i: number) => {
    setNewImageFiles(prev => prev.filter((_, idx) => idx !== i));
    setNewImagePreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const activeCategory = settings?.categories.find(category => category.id === form.category);
  const incompatibleSizes = activeCategory ? selectedSizes.filter(size => !activeCategory.sizes.includes(size)) : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!settings || !activeCategory) { setError(settingsError || (lang === 'ar' ? 'خيارات الكتالوج غير متاحة.' : 'Les options du catalogue sont indisponibles.')); return; }
    if (incompatibleSizes.length) { setError(copy.incompatibleSizes); return; }
    setLoading(true);
    try {
      await adminUpdateProduct(
        id!,
        { ...form, sizes: selectedSizes, colors: selectedColors },
        newImageFiles,
        existingImages,
      );
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="admin-shell min-h-screen flex items-center justify-center">
      <div className="space-y-4 w-full max-w-lg px-6">
        {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-beige animate-pulse rounded" />)}
      </div>
    </div>
  );

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="admin-shell min-h-screen">
      <nav className="mobile-form-nav bg-dark-green text-cream px-6 py-4 flex items-center justify-between">
        <Link href="/admin/dashboard" className="mobile-nav-name font-serif text-xl tracking-widest">Moussa Classic</Link>
        <Link href="/admin/dashboard" className="text-xs tracking-widest opacity-70 hover:opacity-100">{copy.back}</Link>
      </nav>

      <div className="mobile-form-wrap max-w-3xl mx-auto px-6 py-12">
        <h1 className="mobile-form-title font-serif text-4xl font-light text-warm-black mb-12">{copy.editTitle}</h1>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 mb-8">{error}</div>}

        {settingsLoading && !settings && <div role="status" className="mb-5 border border-[#dedacf] bg-[#fbfaf6] px-4 py-3 text-sm text-[#77766c]">{lang === 'ar' ? 'جارٍ تحميل خيارات الكتالوج…' : 'Chargement des options du catalogue…'}</div>}
        {settingsError && !settings && <div role="alert" className="mb-5 border border-[#e3d5cf] bg-[#fbf5f1] px-4 py-3 text-sm text-[#8d5146]">{settingsError}<button type="button" onClick={() => void refresh().catch(() => undefined)} className="ms-3 underline">{lang === 'ar' ? 'إعادة المحاولة' : 'Réessayer'}</button></div>}
        <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-10">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
            <div className="md:col-span-2">
              <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{copy.name} *</label>
              <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="admin-input" />
            </div>
            <div>
              <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{copy.price} *</label>
              <input required type="number" step="0.01" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="admin-input" />
            </div>
            <div>
              <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{copy.category} *</label>
              <select required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="admin-input" disabled={!settings?.categories.length}>
                {settings?.categories.map(category => <option key={category.id} value={category.id}>{lang === 'ar' ? category.labelAr : category.labelFr}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{copy.description}</label>
              <textarea rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="admin-input resize-none" />
            </div>
          </div>

          <div>
            <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-4">{copy.sizes}</label>
            {incompatibleSizes.length > 0 && (
              <div role="alert" className="mb-4 border border-[#e3c8bd] bg-[#fbf5f1] p-3 text-xs text-[#8d5146]">
                <p className="mb-2">{copy.incompatibleSizes}</p>
                <div className="flex flex-wrap gap-2">
                  {incompatibleSizes.map(size => <button key={size} type="button" onClick={() => setSelectedSizes(previous => previous.filter(value => value !== size))} aria-label={`${copy.removeSize}: ${size}`} className="border border-[#d8b8aa] bg-white px-3 py-2">{size} ×</button>)}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {(activeCategory?.sizes ?? []).map(size => (
                <button key={size} type="button" onClick={() => toggleSize(size)}
                  className="mobile-choice h-[52px] min-w-[52px] text-sm border-2 transition-all duration-200 font-medium"
                  style={{ background: selectedSizes.includes(size) ? '#b4935d' : '#fbfaf6', color: selectedSizes.includes(size) ? '#172f27' : '#526158', borderColor: selectedSizes.includes(size) ? '#a8864d' : '#d9d8cd' }}>
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-4">{copy.colors}</label>
            <div className="flex flex-wrap gap-3">
              {(settings?.colors ?? []).map(color => (
                <button key={color.id} type="button" onClick={() => toggleColor(color.id)}
                  className="mobile-choice max-w-full min-h-[48px] flex items-center gap-2 px-3 py-2 border-2 transition-all duration-200 text-xs"
                  style={{ borderColor: selectedColors.includes(color.id) ? '#a8864d' : '#d9d8cd', background: selectedColors.includes(color.id) ? 'rgba(168,134,77,.09)' : '#fbfaf6' }}>
                  <span className="w-5 h-5 rounded-full border border-gray-200 flex-shrink-0" style={{ backgroundColor: color.hex }} />
                  <span className="text-warm-black font-medium">{lang === 'ar' ? color.labelAr : color.labelFr}</span>
                  {selectedColors.includes(color.id) && <span className="text-dark-green">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[9px] tracking-[0.2em] uppercase text-warm-gray mb-4">
              {copy.images} {existingImages.length + newImagePreviews.length > 0 && `(${existingImages.length + newImagePreviews.length})`}
            </label>
            {(existingImages.length > 0 || newImagePreviews.length > 0) && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                {existingImages.map((imgUrl, i) => {
                  const src = getImageUrl(imgUrl);
                  return (
                    <div key={`existing-${i}`} className="relative group aspect-[3/4] bg-beige overflow-hidden">
                      {src ? <img src={src} alt={`Image ${i + 1}`} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-beige flex items-center justify-center"><span className="text-xs text-warm-gray">No img</span></div>}
                      {i === 0 && <span className="absolute top-1 start-1 bg-dark-green text-cream text-[8px] px-1.5 py-0.5">{copy.main}</span>}
                      <button type="button" onClick={() => removeExistingImage(i)} aria-label={lang === 'ar' ? `حذف الصورة ${i + 1}` : `Supprimer l’image ${i + 1}`}
                        className="mobile-image-remove absolute top-1 end-1 w-10 h-10 bg-[#914f45] text-white text-lg flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">×</button>
                    </div>
                  );
                })}
                {newImagePreviews.map((src, i) => (
                  <div key={`new-${i}`} className="relative group aspect-[3/4] bg-beige overflow-hidden">
                    <img src={src} alt={`New ${i + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute top-1 start-1 bg-[#496653] text-white text-[8px] px-1.5 py-0.5">{copy.new}</span>
                    <button type="button" onClick={() => removeNewImage(i)} aria-label={lang === 'ar' ? `حذف الصورة الجديدة ${i + 1}` : `Supprimer la nouvelle image ${i + 1}`}
                      className="mobile-image-remove absolute top-1 end-1 w-10 h-10 bg-[#914f45] text-white text-lg flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">×</button>
                  </div>
                ))}
              </div>
            )}
            <label className="cursor-pointer border-2 border-dashed border-beige p-5 text-center bg-white flex flex-col items-center gap-2 hover:border-dark-green transition-colors block">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-warm-gray">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <span className="text-xs text-warm-gray">{copy.addImages}</span>
              <input type="file" accept="image/*" multiple onChange={handleNewImagesChange} className="hidden" />
            </label>
          </div>

          <div className="mobile-form-actions flex gap-4 pt-4">
            <button type="submit" disabled={loading || settingsLoading || !settings || !activeCategory} className="btn-primary disabled:opacity-60">
              {loading ? copy.saving : copy.save}
            </button>
            <Link href="/admin/dashboard" className="btn-outline inline-block">{copy.cancel}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
