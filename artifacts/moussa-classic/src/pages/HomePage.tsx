import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Crown, Gem, Landmark } from 'lucide-react';
import HeroSlider from '@/components/HeroSlider';
import ProductCard from '@/components/ProductCard';
import ScrollCollections from '@/components/ScrollCollections';
import { getProducts, type Product } from '@/lib/api';
import { useLang } from '@/context/LanguageContext';
import { useSiteImages } from '@/context/SiteImagesContext';

export default function HomePage() {
  const { t } = useLang();
  const { images } = useSiteImages();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState(false);
  const [featuredRetry, setFeaturedRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setFeaturedLoading(true);
    setFeaturedError(false);
    getProducts()
      .then(all => {
        if (active) setFeatured(all.slice(0, 4));
      })
      .catch(() => {
        if (active) setFeaturedError(true);
      })
      .finally(() => {
        if (active) setFeaturedLoading(false);
      });
    return () => { active = false; };
  }, [featuredRetry]);

  const collections = [
    { title: t.collectionSuits, note: t.noteSuits, category: 'suits', image: images.collectionSuits, position: 'center 42%' },
    { title: t.collectionOuterwear, note: t.noteOuterwear, category: 'outerwear', image: images.collectionOuterwear, position: 'center 48%' },
    { title: t.collectionShirts, note: t.noteShirts, category: 'shirts', image: images.collectionShirts, position: 'center 42%' },
    { title: t.collectionAccessories, note: t.noteAccessories, category: 'accessories', image: images.collectionAccessories, position: 'center 88%' },
  ];

  return (
    <main className="mc-home">
      <HeroSlider />

      <section id="about" className="mc-story">
        <div className="mc-story-inner">
          <div className="mc-portrait-wrap">
            <img className="mc-portrait" src={images.story} alt={t.aboutImageLabel} />
          </div>
          <div className="mc-story-copy">
            <div className="mc-kicker">{t.aboutSection}</div>
            <h2>{t.aboutHeadline}</h2>
            <p>{t.aboutDescription}</p>
            <Link className="mc-cta mt-5" href="/shop">{t.discoverStory} <span className="mc-arrow">→</span></Link>
          </div>
          <div className="mc-values" aria-label={t.valuesLabel}>
            <div className="mc-value"><Gem aria-hidden="true" /><span>{t.premiumQuality}</span></div>
            <div className="mc-value"><Crown aria-hidden="true" /><span>{t.timelessDesign}</span></div>
            <div className="mc-value"><Landmark aria-hidden="true" /><span>{t.classicHeritage}</span></div>
          </div>
        </div>
      </section>

      <ScrollCollections collections={collections} />

      {(featuredLoading || featuredError || featured.length > 0) && (
        <section id="lookbook" className="mc-featured">
          <div className="mc-section-head">
            <div><div className="mc-kicker">{t.selectedForYou}</div><h2>{t.signaturePieces}</h2></div>
            <Link href="/shop">{t.viewAll} →</Link>
          </div>
          {featuredError ? (
            <div className="text-center py-10" role="alert">
              <p className="text-warm-gray text-sm mb-4">{t.latestItemsFailed}</p>
              <button type="button" className="mc-cta" onClick={() => setFeaturedRetry(count => count + 1)}>
                {t.retry} <span className="mc-arrow">→</span>
              </button>
            </div>
          ) : featuredLoading ? (
            <p className="text-center text-warm-gray text-sm py-10" role="status">{t.loadingLatest}</p>
          ) : (
            <div className="mc-product-grid">{featured.map(product => <ProductCard key={product.id} product={product} />)}</div>
          )}
        </section>
      )}

      <section className="mc-note">
        <p className="mc-eyebrow">{t.pointOfView}</p>
        <h2>{t.mottoLine1}<br /><em>{t.mottoLine2}</em></h2>
        <p>{t.noteDescription}</p>
        <Link className="mc-cta" href="/shop">{t.exploreTheCollection} <span className="mc-arrow">→</span></Link>
      </section>
    </main>
  );
}
