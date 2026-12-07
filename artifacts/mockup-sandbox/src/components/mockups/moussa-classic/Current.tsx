import "./_group.css";

const currentProducts = [
  { name: "The Heritage Loafer", category: "MEN", price: "18 500 DA", image: "/__mockup/images/rym-hero1.jpg" },
  { name: "The Weekend Classic", category: "MEN", price: "16 900 DA", image: "/__mockup/images/rym-hero2.jpg" },
  { name: "The Italian Driver", category: "MEN", price: "21 000 DA", image: "/__mockup/images/rym-hero3.jpg" },
  { name: "The Essential", category: "MEN", price: "15 500 DA", image: "/__mockup/images/rym-hero1.jpg" },
];

export function Current() {
  return (
    <main className="min-h-screen bg-[#f5f0e8] text-[#1c1c1c]">
      <header className="absolute inset-x-0 top-0 z-10 flex h-20 items-center justify-between px-8 md:px-14">
        <nav className="hidden gap-8 text-[10px] font-medium uppercase tracking-[.22em] text-white/80 md:flex">
          <a href="#">Shop</a><a href="#">Men&apos;s</a>
        </nav>
        <img src="/__mockup/images/rym-logo.png" alt="Rym Shoes" className="absolute left-1/2 h-14 w-14 -translate-x-1/2 rounded-full object-cover" />
        <div className="ml-auto flex items-center gap-5 text-xs uppercase tracking-widest text-white/80">
          <span>FR / عر</span><span>Account</span><span>Bag (0)</span>
        </div>
      </header>

      <section className="relative flex min-h-[720px] items-end overflow-hidden bg-[#2c3e35] px-8 pb-20 md:min-h-[820px] md:px-16">
        <img src="/__mockup/images/rym-hero1.jpg" alt="Leather loafers" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101b16]/80 via-[#1c2a23]/25 to-[#101b16]/30" />
        <div className="relative z-[1] max-w-2xl">
          <p className="mb-6 text-[10px] uppercase tracking-[.35em] text-white/65">Collection Printemps / Été 2025</p>
          <h1 className="font-['Cormorant_Garamond'] text-6xl font-light leading-[.95] text-[#f5f0e8] md:text-8xl">
            Chaussures<br /><em>pour l&apos;Élégance</em><br />Moderne.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/65">Chaque paire est une déclaration subtile. Conçue pour ceux qui comprennent que le vrai luxe se murmure.</p>
          <div className="mt-8 flex items-center gap-8">
            <a href="#" className="border border-[#f5f0e8] px-7 py-4 text-[10px] font-medium uppercase tracking-[.2em] text-[#f5f0e8]">Acheter</a>
            <a href="#" className="text-[10px] uppercase tracking-[.2em] text-white/70">Voir Homme →</a>
          </div>
        </div>
        <span className="absolute bottom-8 left-1/2 text-[9px] uppercase tracking-[.25em] text-white/50">Défiler ↓</span>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 md:px-12">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -bottom-3 -left-3 h-full w-full bg-[#e8dcc8]" />
            <img src="/__mockup/images/rym-hero2.jpg" alt="Classic leather shoes" className="relative aspect-[4/5] w-full object-cover" />
          </div>
          <div className="max-w-xl md:pl-10">
            <p className="text-[9px] uppercase tracking-[.3em] text-[#6b6560]">The Rym Shoes Philosophy</p>
            <h2 className="mt-4 font-['Cormorant_Garamond'] text-5xl font-light leading-tight">Buy less, choose well,<br /><em>make it last.</em></h2>
            <p className="mt-5 text-sm leading-7 text-[#6b6560]">Every pair is made for those who value quiet quality, considered details, and a style that lasts beyond the season.</p>
            <a href="#" className="mt-7 inline-block border border-[#2c3e35] px-7 py-3 text-[10px] uppercase tracking-[.2em] text-[#2c3e35]">Discover the story →</a>
          </div>
        </div>
      </section>

      <section className="bg-[#eee7dc] px-6 py-16 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between">
            <div><p className="text-[9px] uppercase tracking-[.3em] text-[#6b6560]">Curated for you</p><h2 className="mt-2 font-['Cormorant_Garamond'] text-4xl font-light">Featured Pieces</h2></div>
            <a href="#" className="hidden text-[10px] uppercase tracking-[.2em] md:block">View all →</a>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {currentProducts.map((product) => (
              <article key={product.name}>
                <img src={product.image} alt={product.name} className="aspect-[3/4] w-full object-cover" />
                <p className="mt-3 text-[9px] uppercase tracking-[.2em] text-[#6b6560]">{product.category}</p>
                <h3 className="mt-1 font-['Cormorant_Garamond'] text-xl">{product.name}</h3>
                <p className="mt-1 text-xs">{product.price}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#1c1c1c] px-8 py-12 text-[#f5f0e8]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 border-b border-white/15 pb-8 md:flex-row md:items-center">
          <span className="font-['Cormorant_Garamond'] text-2xl tracking-[.15em]">RYM SHOES</span>
          <nav className="flex gap-6 text-[9px] uppercase tracking-[.18em] text-white/65"><a href="#">Shop</a><a href="#">Men</a><a href="#">Account</a></nav>
          <span className="text-[10px] text-white/55">Follow us · Newsletter</span>
        </div>
        <p className="mx-auto mt-6 max-w-7xl text-[9px] text-white/40">© 2026 Rym Shoes. Tous droits réservés.</p>
      </footer>
    </main>
  );
}
