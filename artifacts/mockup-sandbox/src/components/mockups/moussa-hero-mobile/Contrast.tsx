import { useEffect, useState } from "react";
import "./_group.css";
import "./Contrast.css";

const slides = [
  { src: "/__mockup/images/moussa-hero.webp", alt: "A gentleman in relaxed tailoring beside a classic car", position: "center 42%" },
  { src: "/__mockup/images/moussa-heritage.jpg", alt: "A gentleman wearing a classic dark three-piece suit", position: "center 31%" },
  { src: "/__mockup/images/moussa-hero.webp", alt: "A timeless menswear look in a historic courtyard", position: "68% center" },
];

function Navbar() {
  const [count] = useState(0);
  const [lang, setLang] = useState<"fr" | "ar">("fr");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className={`mc-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="mc-header-inner" dir={lang === "ar" ? "rtl" : "ltr"}>
          <div>
            <button onClick={() => setMobileOpen(true)} className="mc-icon-button mc-menu-button" aria-label="Open navigation menu" aria-expanded={mobileOpen}>
              <svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
            <a href="/" aria-label="Moussa Classic home" className="mc-brand-link">
              <img src="/__mockup/images/moussa-logo.png" alt="Moussa Classic" className="mc-logo" />
            </a>
          </div>
          <nav className="mc-nav" aria-label="Main navigation">
            <a href="/">Home</a>
            <a href="/#about">About</a>
            <a href="/#collections">Collections</a>
            <a href="/#lookbook">Lookbook</a>
            <a href="/#contact">Contact</a>
          </nav>
          <div className="mc-tools">
            <button onClick={() => setLang((value) => value === "ar" ? "fr" : "ar")} className="mc-language" aria-label="Change language">
              {lang === "ar" ? "FR" : "عر"}
            </button>
            <a href="/shop" className="mc-icon-button" aria-label="Search collections">
              <svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.5 15.5 5 5" /></svg>
            </a>
            <a href="/cart" className="mc-icon-button" aria-label={`Shopping bag, ${count} items`}>
              <svg viewBox="0 0 24 24"><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              {count > 0 && <span className="mc-cart-count">{count}</span>}
            </a>
          </div>
        </div>
      </header>
      {mobileOpen && (
        <div className="mc-mobile-panel" onClick={() => setMobileOpen(false)}>
          <button onClick={() => setMobileOpen(false)} className="mc-mobile-close" aria-label="Close navigation menu">×</button>
          <nav aria-label="Mobile navigation" onClick={(event) => event.stopPropagation()}>
            {[
              ["/", "Home"], ["/#about", "About"], ["/#collections", "Collections"], ["/#lookbook", "Lookbook"], ["/#contact", "Contact"],
              ["/shop", "Shop"], ["/login", "Account"], ["/cart", "Cart"],
            ].map(([href, label]) => <a key={href} href={href} onClick={() => setMobileOpen(false)}>{label}</a>)}
            <button onClick={() => { setLang((value) => value === "ar" ? "fr" : "ar"); setMobileOpen(false); }} className="mc-language mx-auto">
              {lang === "ar" ? "Français" : "العربية"}
            </button>
          </nav>
        </div>
      )}
    </>
  );
}

function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % slides.length);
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
    <section className="mc-hero" aria-label="Moussa Classic campaign">
      {slides.map((slide, i) => (
        <div key={i} className="absolute inset-0 transition-opacity duration-700 ease-in-out" style={{ opacity: i === current ? (animating ? 0 : 1) : 0, zIndex: i === current ? 0 : -1 }}>
          <img src={slide.src} alt={slide.alt} className="mc-hero-photo" style={{ objectPosition: slide.position }} />
        </div>
      ))}
      <div className="mc-hero-content" dir="ltr">
        <p className="mc-eyebrow">Timeless elegance</p>
        <h1><span>OLD</span><span>MONEY</span></h1>
        <p className="mc-hero-italic">More than fashion...<br />a lifestyle.</p>
        <a href="/shop" className="mc-cta">Explore collection <span className="mc-arrow">→</span></a>
      </div>
      <a className="mc-scroll" href="#about"><span className="mc-scroll-line" />Scroll</a>
      <div className="mc-slide-count">
        <b>{String(current + 1).padStart(2, "0")}</b> / {String(slides.length).padStart(2, "0")}
        <button className="mc-slide-control" type="button" aria-label="Previous campaign" onClick={() => goTo((current + slides.length - 1) % slides.length)}>‹</button>
        <button className="mc-slide-control" type="button" aria-label="Next campaign" onClick={() => goTo((current + 1) % slides.length)}>›</button>
      </div>
    </section>
  );
}

export function Contrast() {
  return <main className="min-h-screen"><Navbar /><HeroSlider /></main>;
}
