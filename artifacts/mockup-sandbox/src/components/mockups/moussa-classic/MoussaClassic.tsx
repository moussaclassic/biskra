import "./_group.css";

const collections = [
  { title: "Suits", note: "The art of occasion", image: "/__mockup/images/moussa-heritage.jpg", position: "center 37%" },
  { title: "Outerwear", note: "Made for the in-between", image: "/__mockup/images/moussa-hero.webp", position: "left 54%" },
  { title: "Shirts", note: "Everyday, considered", image: "/__mockup/images/moussa-hero.webp", position: "center 45%" },
  { title: "Accessories", note: "The final distinction", image: "/__mockup/images/moussa-heritage.jpg", position: "center 72%" },
];

function Arrow() {
  return <span aria-hidden="true" className="mc-arrow">↗</span>;
}

function Crest() {
  return (
    <img
      className="mc-logo"
      src="/__mockup/images/moussa-logo.png"
      alt="Moussa Classic"
    />
  );
}

export function MoussaClassic() {
  return (
    <main className="mc-page">
      <style>{`
        .mc-page {
          --mc-black: #11100e; --mc-ink: #181613; --mc-gold: #c6a16d;
          --mc-muted-gold: #a88a62; --mc-cream: #e9dfce; --mc-soft: #b8ad9b;
          background: var(--mc-black); color: var(--mc-cream); min-height: 100dvh;
          font-family: "Montserrat", sans-serif; overflow: hidden;
        }
        .mc-page * { box-sizing: border-box; }
        .mc-page a { color: inherit; text-decoration: none; }
        .mc-page a:focus-visible, .mc-page button:focus-visible, .mc-page input:focus-visible {
          outline: 2px solid var(--mc-gold); outline-offset: 5px;
        }
        .mc-header {
          position: absolute; z-index: 5; top: 0; left: 0; right: 0; height: 94px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 clamp(22px, 5vw, 76px); border-bottom: 1px solid rgba(223,194,147,.12);
          background: linear-gradient(180deg, rgba(12,11,10,.55), transparent);
        }
        .mc-logo { width: 150px; height: auto; object-fit: contain; mix-blend-mode: screen; }
        .mc-nav { position: absolute; left: 50%; transform: translateX(-50%); display: flex; gap: clamp(22px, 4vw, 56px); }
        .mc-nav a, .mc-tools, .mc-eyebrow, .mc-kicker, .mc-footer small {
          font-size: 9px; text-transform: uppercase; letter-spacing: .2em;
        }
        .mc-nav a { color: #e6d6bd; transition: color .25s ease; }
        .mc-nav a:hover, .mc-footer a:hover { color: var(--mc-gold); }
        .mc-tools { display: flex; gap: 21px; align-items: center; color: #dfc293; }
        .mc-icon { width: 17px; height: 17px; display: inline-flex; }
        .mc-icon svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.4; }
        .mc-menu { display: none; border: 0; color: var(--mc-gold); background: none; padding: 8px; cursor: pointer; }
        .mc-hero {
          height: min(780px, 100svh); min-height: 650px; position: relative; display: flex;
          align-items: center; background: #30281e; overflow: hidden;
        }
        .mc-hero-photo { position: absolute; inset: 0 0 0 0; width: 100%; height: 100%; object-fit: cover; object-position: center 42%; }
        .mc-hero::before { content: ""; position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(90deg, rgba(12,11,10,.96) 0%, rgba(12,11,10,.76) 28%, rgba(12,11,10,.16) 67%, rgba(12,11,10,.08) 100%),
          linear-gradient(0deg, rgba(12,11,10,.38), transparent 28%, rgba(12,11,10,.22)); }
        .mc-hero-content { z-index: 2; width: min(590px, 52%); margin-left: clamp(28px, 6vw, 92px); padding-top: 35px; }
        .mc-eyebrow { color: var(--mc-gold); letter-spacing: .37em; }
        .mc-hero h1 { margin: 17px 0 10px; color: #dbb982; font: 300 clamp(66px, 9.1vw, 132px)/.79 "Cormorant Garamond", serif; letter-spacing: -.045em; }
        .mc-hero h1 span { display: block; }
        .mc-hero h1 span:last-child { font-size: .78em; letter-spacing: .005em; padding-left: 6px; }
        .mc-hero-italic { margin: 27px 0 26px 7px; color: #eadcc7; font: italic 300 clamp(22px, 2.6vw, 34px)/1.05 "Cormorant Garamond", serif; }
        .mc-cta { min-height: 48px; display: inline-flex; align-items: center; justify-content: space-between; gap: 34px; padding: 0 20px;
          border: 1px solid var(--mc-gold); color: #e2c493 !important; font-size: 9px; text-transform: uppercase; letter-spacing: .17em; transition: background .25s ease, color .25s ease; }
        .mc-cta:hover { background: var(--mc-gold); color: var(--mc-black) !important; }
        .mc-arrow { font-size: 16px; line-height: 1; }
        .mc-scroll { position: absolute; z-index: 2; bottom: 25px; left: clamp(30px, 7vw, 100px); display: flex; align-items: center; gap: 13px; color: #d5c4a8; font-size: 8px; letter-spacing: .2em; text-transform: uppercase; }
        .mc-scroll-line { width: 1px; height: 39px; background: var(--mc-gold); }
        .mc-slide-count { position: absolute; z-index: 2; right: clamp(25px, 6vw, 85px); bottom: 33px; font-size: 9px; letter-spacing: .18em; color: #e0d0b7; }
        .mc-slide-count b { color: var(--mc-gold); font-weight: 400; }
        .mc-story { background: #151310; position: relative; border-top: 1px solid rgba(198,161,109,.34); border-bottom: 1px solid rgba(198,161,109,.28); }
        .mc-story-inner { max-width: 1330px; margin: auto; padding: 64px clamp(24px, 6vw, 84px); display: grid; grid-template-columns: minmax(250px, .85fr) minmax(300px, 1.2fr) minmax(160px, .55fr); gap: clamp(35px, 6vw, 88px); align-items: center; }
        .mc-portrait-wrap { position: relative; padding: 0 0 15px 15px; }
        .mc-portrait-wrap::before { content: ""; position: absolute; left: 0; bottom: 0; width: 81%; height: 84%; border: 1px solid var(--mc-gold); opacity: .75; }
        .mc-portrait { width: 100%; aspect-ratio: .95; display: block; position: relative; object-fit: cover; object-position: center 34%; filter: saturate(.72) sepia(.08); }
        .mc-story-copy { padding: 8px 0; }
        .mc-kicker { display: flex; align-items: center; gap: 15px; color: var(--mc-gold); }
        .mc-kicker::after { content: ""; width: 75px; height: 1px; background: rgba(198,161,109,.55); }
        .mc-story h2, .mc-collections h2, .mc-note h2 { margin: 16px 0; font: 300 clamp(34px, 4vw, 52px)/.98 "Cormorant Garamond", serif; color: #d9b77e; }
        .mc-story-copy p { max-width: 470px; color: #c2b8a9; font: 300 13px/1.9 "Cormorant Garamond", serif; letter-spacing: .015em; }
        .mc-story-copy .mc-cta { margin-top: 15px; min-height: 43px; }
        .mc-values { border-left: 1px solid rgba(198,161,109,.58); padding-left: clamp(20px, 3vw, 42px); display: grid; gap: 27px; }
        .mc-value { display: grid; grid-template-columns: 31px 1fr; align-items: center; gap: 12px; color: var(--mc-gold); }
        .mc-value svg { width: 28px; height: 28px; fill: none; stroke: currentColor; stroke-width: 1.1; }
        .mc-value span { font-size: 8px; text-transform: uppercase; letter-spacing: .15em; line-height: 1.7; }
        .mc-collections { padding: 73px clamp(24px, 6vw, 84px) 86px; max-width: 1500px; margin: auto; }
        .mc-section-head { display: flex; align-items: end; justify-content: space-between; margin-bottom: 29px; }
        .mc-section-head h2 { margin: 11px 0 0; font-size: clamp(35px, 4vw, 49px); }
        .mc-collection-controls { display: flex; gap: 10px; padding-bottom: 5px; }
        .mc-collection-controls span { width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid rgba(198,161,109,.55); color: var(--mc-gold); font: 16px "Cormorant Garamond", serif; }
        .mc-collection-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 17px; }
        .mc-collection-card { position: relative; min-width: 0; display: block; aspect-ratio: .92; overflow: hidden; border: 1px solid rgba(198,161,109,.44); background: #27221b; }
        .mc-collection-card img { width: 100%; height: 100%; object-fit: cover; transition: transform .65s cubic-bezier(.2,.7,.2,1); filter: saturate(.67) brightness(.82); }
        .mc-collection-card:hover img { transform: scale(1.045); }
        .mc-collection-card::after { content: ""; position: absolute; inset: 35% 0 0; background: linear-gradient(transparent, rgba(13,12,10,.91)); }
        .mc-card-copy { position: absolute; z-index: 1; left: 20px; bottom: 19px; }
        .mc-card-copy small { color: #d2b68c; font: italic 13px "Cormorant Garamond", serif; }
        .mc-card-copy h3 { margin: 8px 0 4px; color: #f0e5d1; font: 400 23px "Cormorant Garamond", serif; text-transform: uppercase; letter-spacing: .035em; }
        .mc-card-copy span { color: var(--mc-gold); font-size: 8px; text-transform: uppercase; letter-spacing: .2em; }
        .mc-note { padding: 67px 25px 73px; text-align: center; border-top: 1px solid rgba(198,161,109,.2); background: #191713; }
        .mc-note h2 { max-width: 700px; margin: 14px auto 17px; font-size: clamp(36px, 5vw, 62px); }
        .mc-note p { margin: 0 auto 25px; max-width: 500px; color: #bcb1a1; font: 300 14px/1.8 "Cormorant Garamond", serif; }
        .mc-footer { background: #0c0b0a; border-top: 1px solid rgba(198,161,109,.35); }
        .mc-footer-main { max-width: 1440px; margin: auto; padding: 30px clamp(24px, 5vw, 70px); display: flex; align-items: center; justify-content: space-between; gap: 24px; }
        .mc-footer .mc-logo { width: 145px; }
        .mc-footer nav { display: flex; gap: clamp(15px, 3vw, 36px); color: #c9b99f; font-size: 8px; text-transform: uppercase; letter-spacing: .16em; }
        .mc-social { display: flex; gap: 14px; color: var(--mc-gold); }
        .mc-social a { border: 1px solid rgba(198,161,109,.45); width: 27px; height: 27px; display: grid; place-items: center; font: 12px "Cormorant Garamond", serif; }
        .mc-newsletter { display: flex; border-bottom: 1px solid rgba(198,161,109,.6); }
        .mc-newsletter label { position: absolute; width: 1px; height: 1px; clip: rect(0,0,0,0); overflow: hidden; }
        .mc-newsletter input { width: 155px; background: transparent; border: 0; padding: 9px 2px; color: var(--mc-cream); font: 10px "Montserrat", sans-serif; }
        .mc-newsletter button { border: 0; background: transparent; color: var(--mc-gold); font-size: 16px; cursor: pointer; }
        .mc-footer-bottom { border-top: 1px solid rgba(198,161,109,.14); padding: 15px clamp(24px, 5vw, 70px); display: flex; justify-content: space-between; gap: 20px; color: #847b6c; font: 10px "Cormorant Garamond", serif; }
        .mc-footer-bottom em { color: var(--mc-gold); font-size: 15px; }
        @media (max-width: 800px) {
          .mc-header { height: 76px; padding-inline: 20px; }
          .mc-logo { width: 125px; }
          .mc-nav { gap: 17px; }
          .mc-nav a { font-size: 8px; letter-spacing: .12em; }
          .mc-tools { gap: 13px; }
          .mc-hero { height: 760px; min-height: 660px; align-items: end; padding-bottom: 105px; }
          .mc-hero-photo { object-position: 57% center; }
          .mc-hero::before { background: linear-gradient(90deg, rgba(12,11,10,.83), rgba(12,11,10,.24) 100%), linear-gradient(0deg, rgba(12,11,10,.75), transparent 72%); }
          .mc-hero-content { width: 78%; margin-left: 7vw; }
          .mc-story-inner { grid-template-columns: minmax(190px, .8fr) 1.2fr; gap: 35px; }
          .mc-values { grid-column: 1/-1; border-left: 0; border-top: 1px solid rgba(198,161,109,.4); padding: 24px 0 0; display: flex; justify-content: space-around; }
          .mc-collection-grid { grid-template-columns: repeat(2, 1fr); gap: 13px; }
          .mc-footer-main { flex-wrap: wrap; }
        }
        @media (max-width: 560px) {
          .mc-header { height: 69px; }
          .mc-header .mc-logo { width: 117px; }
          .mc-nav { display: none; }
          .mc-menu { display: inline-flex; }
          .mc-tools .mc-account { display: none; }
          .mc-hero { min-height: 690px; height: 92svh; max-height: 830px; padding-bottom: 98px; }
          .mc-hero-photo { object-position: 60% center; }
          .mc-hero::before { background: linear-gradient(90deg, rgba(12,11,10,.79), rgba(12,11,10,.1)), linear-gradient(0deg, rgba(12,11,10,.76), transparent 80%); }
          .mc-hero-content { width: 92%; margin-left: 22px; padding-top: 50px; }
          .mc-hero h1 { font-size: clamp(69px, 19vw, 96px); }
          .mc-hero-italic { margin-top: 22px; font-size: 26px; }
          .mc-slide-count { right: 24px; bottom: 26px; }
          .mc-scroll { left: 24px; bottom: 19px; gap: 8px; }
          .mc-scroll-line { height: 26px; }
          .mc-story-inner { padding: 48px 24px; grid-template-columns: 1fr; gap: 35px; }
          .mc-portrait-wrap { width: 78%; max-width: 330px; margin: auto; }
          .mc-story-copy { padding: 0 4px; }
          .mc-story h2 { font-size: 43px; }
          .mc-values { gap: 8px; justify-content: space-between; }
          .mc-value { grid-template-columns: 24px 1fr; gap: 6px; }
          .mc-value svg { width: 22px; height: 22px; }
          .mc-value span { font-size: 7px; letter-spacing: .08em; }
          .mc-collections { padding: 51px 19px 58px; }
          .mc-section-head { margin-bottom: 20px; }
          .mc-section-head h2 { font-size: 37px; }
          .mc-collection-controls { display: none; }
          .mc-collection-grid { gap: 9px; }
          .mc-collection-card { aspect-ratio: .78; }
          .mc-card-copy { left: 12px; bottom: 13px; }
          .mc-card-copy h3 { font-size: 18px; }
          .mc-card-copy small { font-size: 11px; }
          .mc-card-copy span { font-size: 7px; }
          .mc-note { padding: 55px 23px 58px; }
          .mc-footer-main { justify-content: center; flex-direction: column; padding: 29px 20px; }
          .mc-footer nav { flex-wrap: wrap; justify-content: center; }
          .mc-footer-bottom { flex-direction: column; text-align: center; align-items: center; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mc-page *, .mc-page *::before, .mc-page *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
        }
      `}</style>
      <header className="mc-header">
        <a href="#home" aria-label="Moussa Classic home"><Crest /></a>
        <nav className="mc-nav" aria-label="Main navigation">
          <a href="#home">Home</a><a href="#story">About</a><a href="#collections">Collections</a><a href="#lookbook">Lookbook</a><a href="#contact">Contact</a>
        </nav>
        <div className="mc-tools">
          <a className="mc-icon" href="#collections" aria-label="Search collections"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.5 15.5 5 5"/></svg></a>
          <a className="mc-icon mc-account" href="#contact" aria-label="Shopping bag"><svg viewBox="0 0 24 24"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></a>
          <button className="mc-menu" aria-label="Open menu"><span className="mc-icon"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></span></button>
        </div>
      </header>
      <section className="mc-hero" id="home" aria-labelledby="mc-title">
        <img className="mc-hero-photo" src="/__mockup/images/moussa-hero.webp" alt="A gentleman in relaxed tailoring beside a classic car beneath a Parisian pavilion" />
        <div className="mc-hero-content">
          <p className="mc-eyebrow">Timeless elegance</p>
          <h1 id="mc-title"><span>OLD</span><span>MONEY</span></h1>
          <p className="mc-hero-italic">More than fashion...<br />a lifestyle.</p>
          <a href="#collections" className="mc-cta">Explore collection <Arrow /></a>
        </div>
        <a className="mc-scroll" href="#story"><span className="mc-scroll-line" />Scroll down</a>
        <div className="mc-slide-count"><b>01</b> &nbsp;/&nbsp; 03 &nbsp;&nbsp; <span aria-hidden="true">‹ &nbsp; ›</span></div>
      </section>
      <section className="mc-story" id="story" aria-labelledby="mc-story-title">
        <div className="mc-story-inner">
          <div className="mc-portrait-wrap">
            <img className="mc-portrait" src="/__mockup/images/moussa-heritage.jpg" alt="A gentleman in a dark three-piece suit and classic flat cap" />
          </div>
          <div className="mc-story-copy">
            <div className="mc-kicker">About Moussa Classic</div>
            <h2 id="mc-story-title">Heritage. Style. Prestige.</h2>
            <p>Moussa Classic is more than a brand — it is a quiet statement of timeless elegance, inspired by classic taste and refined details. We bring you considered pieces that never go out of style.</p>
            <a className="mc-cta" href="#lookbook">Discover our story <Arrow /></a>
          </div>
          <div className="mc-values" aria-label="Our values">
            <div className="mc-value"><svg viewBox="0 0 32 32"><path d="m16 3 12 8-12 18L4 11 16 3Z"/><path d="m4 11 24 0M11 11l5 18 5-18M11 7l5 4 5-4"/></svg><span>Premium<br />quality</span></div>
            <div className="mc-value"><svg viewBox="0 0 32 32"><path d="M16 3 19 9l7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z"/><path d="M8 24h16M11 27h10"/></svg><span>Timeless<br />design</span></div>
            <div className="mc-value"><svg viewBox="0 0 32 32"><path d="M7 27h18M10 23h12M12 19h8M9 15h14M12 11h8M8 7h16M14 3h4v24h-4z"/></svg><span>Classic<br />heritage</span></div>
          </div>
        </div>
      </section>
      <section className="mc-collections" id="collections" aria-labelledby="mc-collection-title">
        <div className="mc-section-head">
          <div><div className="mc-kicker">Our collections</div><h2 id="mc-collection-title">Elegance in Every Detail</h2></div>
          <div className="mc-collection-controls" aria-hidden="true"><span>‹</span><span>›</span></div>
        </div>
        <div className="mc-collection-grid">
          {collections.map((item) => (
            <a className="mc-collection-card" href="#lookbook" key={item.title} aria-label={`Explore ${item.title}`}>
              <img src={item.image} alt="" style={{ objectPosition: item.position }} />
              <div className="mc-card-copy"><small>{item.note}</small><h3>{item.title}</h3><span>Shop now &nbsp; →</span></div>
            </a>
          ))}
        </div>
      </section>
      <section className="mc-note" id="lookbook">
        <p className="mc-eyebrow">The Moussa Classic point of view</p>
        <h2>Wear what remains.<br /><em>Leave the rest behind.</em></h2>
        <p>Thoughtful silhouettes, enduring fabrics, and the confidence to keep things simple. Discover a wardrobe made to be lived in.</p>
        <a className="mc-cta" href="#collections">Explore the collection <Arrow /></a>
      </section>
      <footer className="mc-footer" id="contact">
        <div className="mc-footer-main">
          <a href="#home" aria-label="Moussa Classic home"><Crest /></a>
          <nav aria-label="Footer navigation"><a href="#story">About</a><a href="#collections">Collections</a><a href="#lookbook">Lookbook</a><a href="#contact">Contact</a></nav>
          <div className="mc-social" aria-label="Social links"><a href="#contact" aria-label="Instagram">ig</a><a href="#contact" aria-label="YouTube">yt</a><a href="#contact" aria-label="Pinterest">p</a></div>
          <form className="mc-newsletter" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="mc-email">Join our newsletter</label>
            <input id="mc-email" type="email" placeholder="Your email address" />
            <button type="submit" aria-label="Subscribe to newsletter">→</button>
          </form>
        </div>
        <div className="mc-footer-bottom"><span>© 2025 Moussa Classic. All rights reserved.</span><em>Timeless style. Forever.</em><span>Privacy policy &nbsp; | &nbsp; Terms of service</span></div>
      </footer>
    </main>
  );
}
