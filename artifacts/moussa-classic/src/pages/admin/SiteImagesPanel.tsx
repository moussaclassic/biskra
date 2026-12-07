import { useState, type ChangeEvent } from 'react';
import { useLang } from '@/context/LanguageContext';
import { useSiteImages } from '@/context/SiteImagesContext';
import type { SiteImageKey } from '@/lib/siteImages';

type ImageSlot = {
  key: SiteImageKey;
  title: string;
  aspect: 'hero' | 'portrait';
};

function SiteImageCard({ slot }: { slot: ImageSlot }) {
  const { t } = useLang();
  const { images, replaceImage } = useSiteImages();
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'saved' | 'error'; message: string } | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setSaving(true);
    setStatus(null);
    try {
      await replaceImage(slot.key, file);
      setStatus({ kind: 'saved', message: t.imageSaved });
    } catch (cause) {
      const detail = cause instanceof Error ? ` ${cause.message}` : '';
      setStatus({ kind: 'error', message: `${t.siteImageUploadError}${detail}` });
    } finally {
      setSaving(false);
    }
  };

  const imageClass = slot.aspect === 'hero' ? 'aspect-video' : 'aspect-[4/3]';

  return (
      <article className="overflow-hidden border border-beige bg-white">
      <div className={`${imageClass} bg-beige`}>
        <img src={images[slot.key]} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="space-y-3 p-4">
        <h3 className="font-serif text-lg text-warm-black">{slot.title}</h3>
        <input
          id={`site-image-${slot.key}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
          disabled={saving}
        />
        <button
          type="button"
          className="btn-outline w-full disabled:cursor-wait disabled:opacity-60"
          onClick={() => document.getElementById(`site-image-${slot.key}`)?.click()}
          disabled={saving}
        >
          {saving ? t.savingImage : t.replaceImage}
        </button>
        {status && (
          <p
            className={`text-xs ${status.kind === 'error' ? 'text-red-700' : 'text-dark-green'}`}
            role={status.kind === 'error' ? 'alert' : 'status'}
          >
            {status.message}
          </p>
        )}
      </div>
    </article>
  );
}

export default function SiteImagesPanel() {
  const { t } = useLang();
  const { error, refresh } = useSiteImages();

  const heroSlots: ImageSlot[] = [
    { key: 'hero1', title: t.heroSlide1, aspect: 'hero' },
    { key: 'hero2', title: t.heroSlide2, aspect: 'hero' },
    { key: 'hero3', title: t.heroSlide3, aspect: 'hero' },
  ];
  const storySlots: ImageSlot[] = [
    { key: 'story', title: t.aboutImageLabel, aspect: 'portrait' },
  ];
  const collectionSlots: ImageSlot[] = [
    { key: 'collectionSuits', title: t.collectionSuits, aspect: 'portrait' },
    { key: 'collectionOuterwear', title: t.collectionOuterwear, aspect: 'portrait' },
    { key: 'collectionShirts', title: t.collectionShirts, aspect: 'portrait' },
    { key: 'collectionAccessories', title: t.collectionAccessories, aspect: 'portrait' },
  ];

  return (
    <section className="space-y-10" aria-labelledby="site-images-title">
      <header>
        <h2 id="site-images-title" className="font-serif text-3xl font-light text-warm-black">
          {t.siteImagesTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-warm-gray">{t.siteImagesDescription}</p>
      </header>

      {error && (
        <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          <p>{t.siteImagesLoadError}</p>
          <p className="mt-1 text-xs">{error}</p>
          <button type="button" onClick={() => void refresh()} className="mt-3 min-h-11 px-2 underline underline-offset-2">
            {t.retry}
          </button>
        </div>
      )}

      <div>
        <h3 className="mb-4 border-b border-beige pb-3 text-xs font-semibold uppercase tracking-[0.18em] text-warm-gray">
          {t.heroImagesGroup}
        </h3>
        <div className="site-image-grid grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {heroSlots.map(slot => <SiteImageCard key={slot.key} slot={slot} />)}
        </div>
      </div>

      <div>
        <h3 className="mb-4 border-b border-beige pb-3 text-xs font-semibold uppercase tracking-[0.18em] text-warm-gray">
          {t.aboutSection}
        </h3>
        <div className="site-image-grid grid max-w-sm gap-5">
          {storySlots.map(slot => <SiteImageCard key={slot.key} slot={slot} />)}
        </div>
      </div>

      <div>
        <h3 className="mb-4 border-b border-beige pb-3 text-xs font-semibold uppercase tracking-[0.18em] text-warm-gray">
          {t.collectionImagesGroup}
        </h3>
        <div className="site-image-grid grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {collectionSlots.map(slot => <SiteImageCard key={slot.key} slot={slot} />)}
        </div>
      </div>
    </section>
  );
}
