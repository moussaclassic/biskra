import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import { getProducts, type Product } from '@/lib/api';
import { useLang } from '@/context/LanguageContext';
import { useCatalogSettings } from '@/context/CatalogSettingsContext';

export default function ShopPage() {
  const { t, lang, isRTL } = useLang();
  const { settings, loading: settingsLoading, error: settingsError, refresh: refreshSettings } = useCatalogSettings();
  const params = new URLSearchParams(window.location.search);
  const initCategory = params.get('category') || 'all';
  const [category, setCategory] = useState(initCategory);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setLoading(true);
    setHasError(false);
    getProducts(category)
      .then(setProducts)
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }, [category, retryCount]);

  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="mc-shop-page pt-32 pb-16 max-w-7xl mx-auto px-6">
      <div className="mc-shop-head text-center">
        <p className="text-[9px] tracking-[0.3em] uppercase text-warm-gray mb-3">{t.shopEyebrow}</p>
        <h1 className="mc-shop-title font-serif text-5xl md:text-6xl text-warm-black">
          {t.collectionsHeading}
        </h1>
      </div>

      <div className="mc-shop-filter-wrap">
        <div className="mc-shop-filters" role="group" aria-label={t.filterByCategory}>
          <button type="button" onClick={() => setCategory('all')} className={`mc-shop-filter${category === 'all' ? ' is-active' : ''}`} aria-pressed={category === 'all'}>{t.allCategories}</button>
          {(settings?.categories ?? []).map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`mc-shop-filter${category === c.id ? ' is-active' : ''}`}
              aria-pressed={category === c.id}
            >
              {lang === 'ar' ? c.labelAr : c.labelFr}
            </button>
          ))}
        </div>
      </div>

      {settingsError && <div role="alert" className="mc-shop-state text-sm text-warm-gray">
        <p>{settingsError}</p><button type="button" onClick={() => void refreshSettings().catch(() => undefined)} className="btn-outline mt-3">{t.retry}</button>
      </div>}
      {settingsLoading && !settings && <div aria-busy="true" className="mb-6 h-10 animate-pulse bg-beige" />}

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-beige mb-4" />
              <div className="h-3 bg-beige rounded mb-2 w-1/3" />
              <div className="h-5 bg-beige rounded mb-2 w-3/4" />
              <div className="h-4 bg-beige rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : hasError ? (
        <div className="mc-shop-state mc-shop-error">
          <p className="text-warm-gray text-sm mb-4">{t.productsFailed}</p>
          <button
            type="button"
            onClick={() => setRetryCount(count => count + 1)}
            className="btn-outline"
          >
            {t.retry}
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="mc-shop-state mc-shop-empty">
          <p className="mc-shop-empty-title font-serif text-3xl text-warm-gray mb-3">{t.noProducts}</p>
          <p className="text-sm text-warm-gray">{t.checkBackSoon}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  );
}
