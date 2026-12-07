import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useLang } from '@/context/LanguageContext';
import { useSiteImages } from '@/context/SiteImagesContext';

export default function HeroSlider() {
  const { t, isRTL } = useLang();
  const { images } = useSiteImages();
  const slides = [
    { src: images.hero1, alt: t.heroCampaign, position: 'center 10%' },
    { src: images.hero2, alt: t.heroCampaign, position: 'center 31%' },
    { src: images.hero3, alt: t.heroCampaign, position: '68% center' },
  ];
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % slides.length);
        setAnimating(false);
      }, 600);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (index: number) => {
    if (index === current) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(index);
      setAnimating(false);
    }, 600);
  };

  return (
    <section className="mc-hero" aria-label={t.heroCampaign}>
      {slides.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: i === current ? (animating ? 0 : 1) : 0, zIndex: i === current ? 0 : -1 }}
        >
          <img
            src={slide.src}
            alt={slide.alt}
            className="mc-hero-photo"
            style={{ objectPosition: slide.position }}
          />
        </div>
      ))}

      <div className="mc-hero-content" dir={isRTL ? 'rtl' : 'ltr'}>
        <p className="mc-eyebrow">{t.heroEyebrow}</p>
        <h1>
          <span className="mc-hero-word mc-hero-word--old">OLD</span>
          <span className="mc-hero-word mc-hero-word--money">MONEY</span>
        </h1>
        <p className="mc-hero-italic">{t.heroFashionLine}<br />{t.heroLifestyleLine}</p>
        <Link href="/shop" className="mc-cta">{t.heroExploreCollection} <span className="mc-arrow">→</span></Link>
      </div>

      <a className="mc-scroll" href="#about"><span className="mc-scroll-line" />{t.scroll}</a>
      <div className="mc-slide-count">
        <b>{String(current + 1).padStart(2, '0')}</b> / {String(slides.length).padStart(2, '0')}
        <button className="mc-slide-control" type="button" aria-label={t.previousSlide} onClick={() => goTo((current + slides.length - 1) % slides.length)}>‹</button>
        <button className="mc-slide-control" type="button" aria-label={t.nextSlide} onClick={() => goTo((current + 1) % slides.length)}>›</button>
      </div>
    </section>
  );
}
