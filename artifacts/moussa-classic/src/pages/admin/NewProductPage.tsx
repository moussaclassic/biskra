import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { adminCreateProduct } from '@/lib/api';
import { useLang } from '@/context/LanguageContext';
import { useCatalogSettings } from '@/context/CatalogSettingsContext';
import { adminProductCopy } from './adminProductCopy';

export default function NewProductPage() {
  const [, navigate] = useLocation();
  const { lang, isRTL } = useLang();
  const { settings, loading: settingsLoading, error: settingsError, refresh } = useCatalogSettings();
  const copy = adminProductCopy[lang];
  const [form, setForm] = useState({ name: '', price: '', description: '', category: '' });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (settings?.categories.length && !settings.categories.some(category => category.id === form.category)) {
      setForm(current => ({ ...current, category: settings.categories[0].id }));
    }
  }, [settings, form.category]);

  const activeCategory = settings?.categories.find(category => category.id === form.category);
  const incompatibleSizes = activeCategory ? selectedSizes.filter(size => !activeCategory.sizes.includes(size)) : [];

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, user => {
      if (!user) navigate('/admin/login');
    });
    return () => unsub();
  }, [navigate]);

  const toggleSize = (size: string) =>
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  const toggleColor = (id: string) =>
    setSelectedColors(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setImageFiles(prev => [...prev, ...files]);
    setImagePreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
    e.target.value = '';
  };

  const removeImage = (i: number) => {
    setImageFiles(prev => prev.filter((_, idx) => idx !== i));
    setImagePreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!settings || !activeCategory) { setError(settingsError || (lang === 'ar' ? 'خيارات الكتالوج غير متاحة.' : 'Les options du catalogue sont indisponibles.')); return; }
    if (incompatibleSizes.length) { setError(copy.incompatibleSizes); return; }
    setLoading(true);
    try {
      await adminCreateProduct(
        { ...form, sizes: selectedSizes, colors: selectedColors },
        imageFiles,
      );
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="admin-shell min-h-screen">
      <nav className="mobile-form-nav bg-dark-green text-cream px-6 py-4 flex items-center justify-between">
        <Link href="/admin/dashboard" className="mobile-nav-name font-serif text-xl tracking-widest">Moussa Classic</Link>
        <Link href="/admin/dashboard" className="text-xs tracking-widest opacity-70 hover:opacity-100">{copy.back}</Link>
      </nav>

      <div className="mobile-form-wrap max-w-3xl mx-auto px-6 py-12">
        <h1 className="mobile-form-title font-serif text-4xl font-light text-warm-black mb-12">{copy.newTitle}</h1>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 mb-8">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-10">
          {settingsLoading && !settings && <div role="status" className="border border-[#dedacf] bg-[#fbfaf6] px-4 py-3 text-sm text-[#77766c]">{lang === 'ar' ? 'جارٍ تحميل خيارات الكتالوج…' : 'Chargement des options du catalogue…'}</div>}
          {settingsError && !settings && <div role="alert" className="mb-5 border border-[#e3d5cf] bg-[#fbf5f1] px-4 py-3 text-sm text-[#8d5146]">{settingsError}<button type="button" onClick={() => void refresh().catch(() => undefined)} className="ms-3 underline">{lang === 'ar' ? 'إعادة المحاولة' : 'Réessayer'}</button></div>}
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
                    {selectedColors.includes(color.id) && <span className="text-dark-green"><span aria-hidden="true">✓</span></span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[9px] tracking-[0.2em] uppercase text-warm-gray mb-4">
              {copy.images} {imagePreviews.length > 0 && `(${imagePreviews.length})`}
            </label>
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                {imagePreviews.map((src, i) => (
                  <div key={i} className="relative group aspect-[3/4] bg-beige overflow-hidden">
                    <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                    {i === 0 && <span className="absolute top-1 left-1 bg-dark-green text-cream text-[8px] px-1.5 py-0.5">{copy.main}</span>}
                    <button type="button" onClick={() => removeImage(i)} aria-label={lang === 'ar' ? `حذف الصورة ${i + 1}` : `Supprimer l’image ${i + 1}`}
                      className="mobile-image-remove absolute top-1 end-1 w-10 h-10 bg-[#914f45] text-white text-lg flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            <label className="cursor-pointer border-2 border-dashed border-beige p-5 text-center bg-white flex flex-col items-center gap-2 hover:border-dark-green transition-colors block">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-warm-gray">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <span className="text-xs text-warm-gray">{copy.upload}</span>
              <input type="file" accept="image/*" multiple onChange={handleImagesChange} className="hidden" />
            </label>
          </div>

          <div className="mobile-form-actions flex gap-4 pt-4">
            <button type="submit" disabled={loading || settingsLoading || !settings || !activeCategory} className="btn-primary disabled:opacity-60">
              {loading ? copy.creating : copy.create}
            </button>
            <Link href="/admin/dashboard" className="btn-outline inline-block">{copy.cancel}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
