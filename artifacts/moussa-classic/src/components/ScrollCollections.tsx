import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'wouter';
import { useLang } from '@/context/LanguageContext';

type Collection = {
  title: string;
  note: string;
  category: string;
  image: string;
  position: string;
};

type ScrollCollectionsProps = {
  collections: Collection[];
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function ScrollCollections({ collections }: ScrollCollectionsProps) {
  const { t } = useLang();
  const descriptions: Record<string, string> = {
    suits: t.descriptionSuits,
    outerwear: t.descriptionOuterwear,
    shirts: t.descriptionShirts,
    accessories: t.descriptionAccessories,
  };
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(media.matches);
    updatePreference();
    media.addEventListener('change', updatePreference);
    return () => media.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>('.mc-header');
    let headerHidden = root.classList.contains('mc-scroll-collections-active');
    const setHeaderHidden = (hidden: boolean) => {
      if (headerHidden === hidden) return;
      headerHidden = hidden;
      root.classList.toggle('mc-scroll-collections-active', hidden);
      if (header) header.inert = hidden;
    };

    if (reducedMotion) {
      setHeaderHidden(false);
      trackRef.current?.querySelectorAll<HTMLElement>('[data-collection-card]').forEach(card => {
        card.inert = false;
        card.style.willChange = 'auto';
      });
      return;
    }
    let frame = 0;
    let trackTop = 0;
    let travel = 1;
    let previousActive = -1;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-collection-card]'));

    const render = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const progress = clamp((scrollY - trackTop) / travel) * (collections.length - 1);
      setHeaderHidden(scrollY >= trackTop && scrollY < trackTop + travel);
      const activeIndex = Math.min(collections.length - 1, Math.round(progress));
      if (activeIndex !== previousActive) {
        previousActive = activeIndex;
        setActive(activeIndex);
        cards.forEach((card, index) => {
          const inert = index !== activeIndex;
          if (card.inert !== inert) card.inert = inert;
        });
      }

      const currentCard = Math.floor(progress);
      cards.forEach((card, index) => {
        const dim = clamp(progress - index);
        let transform: string;
        if (index < progress + 1) {
          const entry = index ? clamp(progress - (index - 1)) : 1;
          const eased = 1 - Math.pow(1 - entry, 3);
          const incoming = index
            ? `translateY(${(1 - eased) * 106}%) rotate(${(1 - eased) * -4.5}deg)`
            : '';
          const stack = index < collections.length - 1
            ? `scale(${1 - 0.045 * dim}) translateY(${-1.8 * dim}%)`
            : '';
          transform = `${incoming} ${stack}`.trim();
        } else {
          transform = 'translateY(106%) rotate(-4.5deg)';
        }

        if (card.style.transform !== transform) card.style.transform = transform;
        const cardDim = String(index < collections.length - 1 ? 0.5 * dim : 0);
        if (card.style.getPropertyValue('--card-dim') !== cardDim) {
          card.style.setProperty('--card-dim', cardDim);
        }
        const willChange = index >= currentCard && index <= currentCard + 1 ? 'transform' : 'auto';
        if (card.style.willChange !== willChange) card.style.willChange = willChange;
      });
    };
    const update = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const measure = () => {
      const rect = track.getBoundingClientRect();
      trackTop = window.scrollY + rect.top;
      travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(stage);
    const home = track.closest('.mc-home');
    if (home) observer.observe(home);
    measure();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
      setHeaderHidden(false);
      cards.forEach(card => { card.style.willChange = 'auto'; });
    };
  }, [collections.length, reducedMotion]);

  const goToCollection = (index: number) => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
    const start = window.scrollY + track.getBoundingClientRect().top;
    window.scrollTo({ top: start + (travel * index) / Math.max(1, collections.length - 1), behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="collections"
      className={`mc-collections mc-scroll-collections${reducedMotion ? ' is-reduced-motion' : ''}`}
      aria-labelledby="mc-collections-title"
    >
      <div className="mc-section-head mc-scroll-collections__heading">
        <div>
          <div className="mc-kicker">{t.collectionsSection}</div>
          <h2 id="mc-collections-title">{t.collectionsHeadline}</h2>
        </div>
        <span className="mc-scroll-collections__edition">{t.collectionEdition}</span>
      </div>

      <div className="mc-scroll-collections__track" ref={trackRef}>
        <div className="mc-scroll-collections__stage" ref={stageRef}>
          <div className="mc-scroll-collections__cards">
            {collections.map((item, index) => (
              <article
                className={`mc-scroll-card mc-scroll-card--${index + 1}`}
                data-collection-card
                key={item.category}
                style={{ '--card-image': `url("${item.image}")`, '--card-position': item.position } as CSSProperties}
                aria-label={`${t.collectionPrefix} ${String(index + 1).padStart(2, '0')}: ${item.title}`}
              >
                <div className="mc-scroll-card__image" aria-hidden="true" />
                <div className="mc-scroll-card__shade" aria-hidden="true" />
                <div className="mc-scroll-card__copy">
                  <span className="mc-scroll-card__pill">{t.collectionPrefix} {String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.title}<em>{item.note}</em></h3>
                  <p>{descriptions[item.category] ?? item.note}</p>
                  <Link className="mc-scroll-card__shop" href={`/shop?category=${item.category}`}>
                    {t.shopNow} <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="mc-scroll-card__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
                <span className="mc-scroll-card__dim" aria-hidden="true" />
              </article>
            ))}
          </div>
          {!reducedMotion && (
            <nav className="mc-scroll-collections__progress" aria-label={t.chooseCollection}>
              {collections.map((item, index) => (
                <button
                  type="button"
                  key={item.category}
                  className={active === index ? 'is-active' : ''}
                  aria-label={`Go to ${item.title}`}
                  aria-current={active === index ? 'step' : undefined}
                  onClick={() => goToCollection(index)}
                />
              ))}
            </nav>
          )}
          {!reducedMotion && (
            <div className="mc-scroll-collections__hint" aria-hidden="true">
              <span /> {t.scrollToExplore}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
