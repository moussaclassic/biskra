import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useCart } from '@/context/CartContext';
import { useLang } from '@/context/LanguageContext';

export default function Navbar() {
  const { count } = useCart();
  const { lang, t, toggleLang, isRTL } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const base = import.meta.env.BASE_URL ?? '/';

  return (
    <>
      <header
        className={`mc-header ${scrolled ? 'is-scrolled' : ''}`}
      >
        <div className="mc-header-inner" dir={isRTL ? 'rtl' : 'ltr'}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="mc-icon-button mc-menu-button"
              aria-label={t.openMenu}
              aria-expanded={mobileOpen}
            >
              <svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
            <Link href="/" aria-label={t.brandHome} className="mc-brand-link">
              <img src={`${base}brand/moussa-classic-logo.png`} alt="Moussa Classic" className="mc-logo" />
            </Link>
          </div>

          <nav className="mc-nav" aria-label={t.navLabel}>
            <Link href="/">{t.home}</Link>
            <a href="/#about">{t.navAbout}</a>
            <a href="/#collections">{t.navCollections}</a>
            <a href="/#lookbook">{t.navLookbook}</a>
            <a href="/#contact">{t.navContact}</a>
          </nav>

          <div className="mc-tools">
            <button onClick={toggleLang} className="mc-language" aria-label={lang === 'ar' ? t.switchToFrench : t.switchToArabic} aria-pressed={lang === 'ar'} type="button">
              {lang === 'ar' ? 'FR' : 'AR'}
            </button>
            <Link href="/shop" className="mc-icon-button" aria-label={t.searchCollections}>
              <svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.5 15.5 5 5" /></svg>
            </Link>
            <Link href="/cart" className="mc-icon-button" aria-label={t.shoppingBagCount.replace('{count}', String(count))}>
              <svg viewBox="0 0 24 24"><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              {count > 0 && <span className="mc-cart-count">{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mc-mobile-panel" onClick={() => setMobileOpen(false)}>
          <button onClick={() => setMobileOpen(false)} className="mc-mobile-close" aria-label={t.closeMenu}>×</button>
          <nav aria-label={t.mobileNavLabel} onClick={event => event.stopPropagation()}>
            {([
              ['/', t.home],
              ['/#about', t.navAbout],
              ['/#collections', t.navCollections],
              ['/#lookbook', t.navLookbook],
              ['/#contact', t.navContact],
              ['/shop', t.shop],
              ['/login', t.account],
              ['/cart', t.cart],
            ] as [string, string][]).map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)}>{label}</Link>
            ))}
            <button onClick={() => { toggleLang(); setMobileOpen(false); }} className="mc-language mx-auto" aria-label={lang === 'ar' ? t.switchToFrench : t.switchToArabic} aria-pressed={lang === 'ar'} type="button">
              {lang === 'ar' ? 'FR' : 'AR'}
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
