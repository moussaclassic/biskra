import { useState, useEffect } from 'react';
import { Link, useParams } from 'wouter';
import { getProduct, getImageUrl, formatPrice, type Product } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useLang } from '@/context/LanguageContext';
import { useCatalogSettings } from '@/context/CatalogSettingsContext';

export default function ProductPage() {
  const { t, lang, isRTL } = useLang();
  const { settings, loading: catalogLoading, error: settingsError, refresh } = useCatalogSettings();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    getProduct(id!)
      .then(data => {
        setProduct(data);
        if (Array.isArray(data.colors) && data.colors.length > 0) setSelectedColor(data.colors[0]);
      })
      .catch(cause => setLoadError(cause instanceof Error ? cause.message : t.productsFailed))
      .finally(() => setLoading(false));
  }, [id, retryCount, t.productsFailed]);

  const handleAddToCart = () => {
    if (!selectedSize) { alert(t.pleaseSelectSize); return; }
    addToCart(product!, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 5000);
  };

  if (loading) {
    return (
      <div className="pt-32 min-h-screen max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 animate-pulse">
          <div className="aspect-[3/4] bg-beige" />
          <div className="pt-8 space-y-4">
            <div className="h-4 bg-beige w-1/4" />
            <div className="h-10 bg-beige w-3/4" />
            <div className="h-8 bg-beige w-1/4" />
            <div className="h-24 bg-beige w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="pt-32 min-h-screen flex flex-col items-center justify-center px-6">
        {loadError && <p role="alert" className="mb-4 text-center text-sm text-warm-gray">{loadError}<button type="button" onClick={() => setRetryCount(count => count + 1)} className="ms-2 underline">{t.retry}</button></p>}
        {settingsError && <p role="alert" className="mb-4 text-sm text-warm-gray">{settingsError}<button type="button" onClick={() => void refresh().catch(() => undefined)} className="ms-2 underline">{t.retry}</button></p>}
        <p className="font-serif text-3xl font-light text-warm-gray mb-6">{t.productNotFound}</p>
        <Link href="/shop" className="btn-primary inline-block">{t.backToShop}</Link>
      </div>
    );
  }

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image_url ? [product.image_url] : [];
  const activeImgUrl = images[activeImage] ? getImageUrl(images[activeImage]) : null;
  const categoryInfo = settings?.categories.find(category => category.id === product.category);
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0
    ? product.sizes
    : categoryInfo?.sizes ?? [];
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const categoryLabel = categoryInfo ? (lang === 'ar' ? categoryInfo.labelAr : categoryInfo.labelFr) : product.category;

  return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="pt-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {catalogLoading && !settings && <p role="status" className="mb-5 text-xs text-warm-gray">{lang === 'ar' ? 'جارٍ تحميل خيارات المنتج…' : 'Chargement des options du produit…'}</p>}
        {settingsError && <p role="alert" className="mb-5 border border-beige px-4 py-3 text-xs text-warm-gray">{settingsError} <button type="button" onClick={() => void refresh().catch(() => undefined)} className="underline">{t.retry}</button></p>}
        <nav className="flex items-center gap-2 text-xs text-warm-gray mb-12 tracking-wider uppercase">
          <Link href="/" className="hover:text-warm-black transition-colors">{t.home}</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-warm-black transition-colors">{t.shop}</Link>
          <span>/</span>
          <span className="text-warm-black">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
          <div className="flex gap-4">
            {images.length > 1 && (
              <div className="flex flex-col gap-2 w-16 flex-shrink-0">
                {images.map((img, i) => {
                  const thumbUrl = getImageUrl(img);
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className="w-16 h-20 bg-beige overflow-hidden flex-shrink-0 border-2 transition-all duration-200"
                    aria-label={t.viewImage.replace('{number}', String(i + 1))}
                  style={{ borderColor: activeImage === i ? '#c7a36b' : 'transparent' }}
                    >
                      {thumbUrl ? <img src={thumbUrl} alt={`View ${i + 1}`} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-beige" />}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex-1 aspect-[3/4] bg-beige overflow-hidden">
              {activeImgUrl ? (
                <img src={activeImgUrl} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-beige">
                  <svg viewBox="0 0 200 150" width="60%" className="text-warm-black/20">
                    <path d="M30 120 Q60 90 100 85 Q140 80 170 120" stroke="currentColor" strokeWidth="2.5" fill="none"/>
                    <rect x="40" y="108" width="120" height="15" rx="3" fill="currentColor" opacity="0.15"/>
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <p className="text-[9px] tracking-[0.2em] uppercase text-warm-gray mb-3">{categoryLabel}</p>
            <h1 className="font-serif text-4xl md:text-5xl font-light text-warm-black leading-tight mb-4">{product.name}</h1>
            <p className="text-2xl font-semibold text-warm-black mb-8 tracking-wide">{formatPrice(product.price)} {t.priceCurrency}</p>

            {product.description && (
              <p className="text-sm leading-relaxed text-warm-gray mb-8 border-t border-beige pt-8">{product.description}</p>
            )}

            {colors.length > 0 && (
              <div className="mb-8">
              <p className="text-[9px] tracking-[0.18em] uppercase text-warm-gray mb-4">
                  {t.colorLabel} — <span className="text-warm-black">{settings?.colors.find(color => color.id === selectedColor)?.[lang === 'ar' ? 'labelAr' : 'labelFr'] ?? selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {colors.map(colorId => {
                    const colorInfo = settings?.colors.find(color => color.id === colorId);
                    if (!colorInfo) return null;
                    const colorLabel = lang === 'ar' ? colorInfo.labelAr : colorInfo.labelFr;
                    return (
                      <button
                        key={colorId}
                        onClick={() => setSelectedColor(colorId)}
                        title={colorLabel}
                        aria-label={colorLabel}
                        className="w-9 h-9 rounded-full border-2 transition-all duration-200 relative"
                        style={{
                          backgroundColor: colorInfo.hex,
                          borderColor: selectedColor === colorId ? '#c7a36b' : 'rgba(199,163,107,.36)',
                          transform: selectedColor === colorId ? 'scale(1.1)' : 'scale(1)',
                        }}
                      >
                        {selectedColor === colorId && (
                          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold"
                            style={{ color: ['#ffffff', '#fff', '#f5f5f0', '#f5e6c8'].includes(colorInfo.hex.toLowerCase()) ? '#2C3E35' : 'white' }}>✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mb-8">
              <p className="text-[9px] tracking-[0.18em] uppercase text-warm-gray mb-4">{t.selectSize}</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className="w-12 h-12 text-sm border transition-all duration-200"
                    style={{
                      background: selectedSize === size ? '#c7a36b' : 'transparent',
                      color: selectedSize === size ? '#100e0b' : '#eee5d6',
                      borderColor: selectedSize === size ? '#c7a36b' : 'rgba(199,163,107,.36)',
                    }}
                  >
                    {size === 'One size' ? t.oneSize : size}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full py-4 text-xs font-semibold tracking-[0.2em] uppercase transition-all duration-300"
              style={{ background: added ? '#c7a36b' : '#211b12', color: added ? '#100e0b' : '#eee5d6' }}
            >
              {added ? `✓ ${t.addedToBag}` : t.addToBag}
            </button>

            <div className="mt-10 border-t border-beige pt-8 space-y-4">
              {[
                [t.fabricLabel, t.premiumFibres],
                [t.cutLabel, t.classicTailoring],
                [t.originLabel, t.moussaCollection],
                [t.careLabel, t.followGarmentLabel],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-warm-gray tracking-wide">{label}</span>
                  <span className="text-warm-black">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
