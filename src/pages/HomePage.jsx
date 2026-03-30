import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI } from '../services/api.js';
import { ProductCard, ProductCardSkeleton } from '../components/ui/index.jsx';

const TESTIMONIALS = [
  { name: 'CHIDIEBERE O.', loc: 'Victoria Island, Lagos', text: "The attention to the grain of the wood and the joinery is unlike anything I've seen. It feels like art that I can actually live with every single day." },
  { name: 'ADAEZE N.', loc: 'Maitama, Abuja', text: "Transformed our entire living room. The quality rivals what I've seen in London and Paris — at a price that finally makes sense for Nigeria." },
  { name: 'EMEKA T.', loc: 'Old GRA, Port Harcourt', text: "The Heritage Dining Table is the centrepiece of every gathering we host. Guests always ask where it is from. I am incredibly proud to say it is Nigerian." },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loadF, setLoadF] = useState(true);
  const [loadB, setLoadB] = useState(true);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    productsAPI.getAll({ featured: true, limit: 3 }).then(r => setFeatured(r.data.products)).catch(() => {}).finally(() => setLoadF(false));
    productsAPI.getAll({ bestseller: true, limit: 4 }).then(r => setBestsellers(r.data.products)).catch(() => {}).finally(() => setLoadB(false));
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % TESTIMONIALS.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      {/* ── HERO ────────────────────────── */}
      <section className="relative h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-primary/20 z-10" />
        <img src="https://images.unsplash.com/photo-1567538096621-38d2284b23ff?w=1800&q=85"
          alt="Luxury Living Room"
          className="absolute inset-0 w-full h-full object-cover scale-105" />
        <div className="relative z-20 container mx-auto px-8 lg:px-12 pt-24">
          <div className="max-w-3xl">
            <span className="block font-label text-sm uppercase tracking-[0.3em] text-white/80 mb-6">Established in Lagos</span>
            <h2 className="font-serif text-7xl md:text-9xl text-white italic leading-[0.9] mb-10">
              Sculpted for <br/><span className="pl-16 md:pl-24">Permanence.</span>
            </h2>
            <div className="flex flex-wrap gap-8 items-center">
              <Link to="/shop" className="btn-primary">
                The New Collection
              </Link>
              <Link to="/about"
                className="text-white font-label text-xs uppercase tracking-widest flex items-center gap-2 group">
                Our Story
                <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-2 duration-300">arrow_right_alt</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORY BENTO GRID ─────────── */}
      <section className="bg-surface py-28 px-8 lg:px-12">
        <div className="max-w-screen-2xl mx-auto">
          <div className="flex justify-between items-end mb-16 flex-wrap gap-6">
            <div className="max-w-xl">
              <h3 className="font-display text-4xl lg:text-5xl mb-4">Curation by Purpose</h3>
              <p className="text-on-surface-variant font-body leading-relaxed">
                Each piece is a dialogue between traditional Nigerian craftsmanship and contemporary design.
              </p>
            </div>
            <Link to="/shop" className="btn-ghost whitespace-nowrap">Browse All</Link>
          </div>
          <div className="grid grid-cols-12 gap-5 h-auto lg:h-[700px]">
            {[
              { name: 'Living', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80', cat: 'Living Room', span: 'col-span-12 md:col-span-7', h: 'h-64 md:h-auto' },
              { name: 'Bedroom', img: 'https://images.unsplash.com/photo-1588046130717-0eb0c9a3ba15?w=600&q=80', cat: 'Bedroom', span: 'col-span-12 md:col-span-5', h: 'h-64 md:h-auto' },
              { name: 'Office', img: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80', cat: 'Office', span: 'col-span-12 md:col-span-5', h: 'h-64 md:h-auto' },
              { name: 'Dining', img: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=80', cat: 'Dining', span: 'col-span-12 md:col-span-7', h: 'h-64 md:h-auto' },
            ].map(room => (
              <Link key={room.name} to={`/shop?category=${encodeURIComponent(room.cat)}`}
                className={`${room.span} ${room.h} bg-surface-container-low relative group overflow-hidden`}>
                <img src={room.img} alt={room.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-6 left-6 z-10">
                  <span className="text-white font-serif text-3xl italic">{room.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED — THE CURATED SELECTS ─ */}
      <section className="bg-surface-container-low py-28 px-8 lg:px-12">
        <div className="max-w-screen-2xl mx-auto">
          <div className="mb-20 text-center">
            <h3 className="font-display text-4xl italic mb-4">The Curated Selects</h3>
            <div className="w-12 h-px bg-primary mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
            {loadF
              ? [...Array(3)].map((_,i) => <ProductCardSkeleton key={i} />)
              : featured.length > 0
                ? featured.map((p,i) => (
                    <div key={p._id} className={i === 1 ? 'md:mt-12' : ''}>
                      <ProductCard product={p} />
                    </div>
                  ))
                : [...Array(3)].map((_,i) => (
                    <div key={i} className={`flex flex-col ${i===1?'md:mt-12':''}`}>
                      <div className="product-img-wrap aspect-[4/5] mb-6 bg-surface-container-high" />
                      <div className="h-6 w-3/4 bg-surface-container-high animate-pulse mb-2" />
                    </div>
                  ))
            }
          </div>
        </div>
      </section>

      {/* ── ATMOSPHERIC QUOTE BANNER ─────── */}
      <section className="relative h-[600px] lg:h-[716px] flex items-center justify-center overflow-hidden">
        <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=80"
          alt="Atmospheric Interior"
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/30 backdrop-blur-[2px]" />
        <div className="relative z-10 text-center max-w-2xl px-6">
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-white italic mb-8 leading-snug">
            "Furniture should tell the story<br/>of the home it inhabits."
          </h2>
          <p className="text-white/70 font-label tracking-widest uppercase text-xs">— TUNDE ARBOR, FOUNDER</p>
        </div>
      </section>

      {/* ── BESTSELLERS ──────────────────── */}
      <section className="bg-surface py-28 px-8 lg:px-12">
        <div className="max-w-screen-2xl mx-auto">
          <div className="flex justify-between items-end mb-16 flex-wrap gap-4">
            <div>
              <span className="eyebrow mb-2 block">Customer Favourites</span>
              <h3 className="font-display text-4xl">Bestsellers</h3>
            </div>
            <Link to="/shop?bestseller=true" className="btn-ghost">View All</Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {loadB
              ? [...Array(4)].map((_,i) => <ProductCardSkeleton key={i} />)
              : bestsellers.map(p => <ProductCard key={p._id} product={p} />)
            }
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────── */}
      <section className="bg-surface-container-low py-28 px-8 lg:px-12 overflow-hidden">
        <div className="max-w-screen-2xl mx-auto flex flex-col lg:flex-row items-center gap-20">
          <div className="flex-1">
            <span className="eyebrow block mb-5 text-primary">Voices of Arbor</span>
            <h3 className="font-display text-4xl lg:text-5xl mb-12">The Living Experience</h3>
            <div className="relative">
              <span className="material-symbols-outlined text-primary-container/20 absolute -top-10 -left-8"
                style={{ fontSize: '96px' }}>format_quote</span>
              <blockquote className="relative z-10 min-h-[160px]">
                {TESTIMONIALS.map((t, i) => (
                  <div key={i} className={`transition-opacity duration-700 ${i === testimonialIdx ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}>
                    <p className="font-serif text-2xl lg:text-3xl italic leading-relaxed mb-8">{t.text}</p>
                    <cite className="not-italic font-label text-xs uppercase tracking-widest text-on-surface flex items-center gap-4">
                      <span className="w-8 h-px bg-primary inline-block" />
                      {t.name}, {t.loc}
                    </cite>
                  </div>
                ))}
              </blockquote>
            </div>
            <div className="flex gap-3 mt-14">
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setTestimonialIdx(i)}
                  className={`h-px transition-all duration-300 ${i === testimonialIdx ? 'bg-primary w-8' : 'bg-outline-variant w-4'}`} />
              ))}
            </div>
          </div>
          <div className="flex-1 w-full">
            <div className="aspect-square bg-surface-container-high">
              <img src="https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=700&q=80"
                alt="Craftsmanship" className="w-full h-full object-cover p-10" />
            </div>
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ───────────────────── */}
      <section className="bg-surface py-20 px-8 lg:px-12">
        <div className="max-w-lg mx-auto text-center">
          <span className="eyebrow block mb-4">Stay Connected</span>
          <h2 className="font-display text-3xl lg:text-4xl mb-3">Design Inspiration, Delivered</h2>
          <p className="text-on-surface-variant text-sm mb-10 leading-relaxed">
            Receive invitations to private viewings and first access to new collections.
          </p>
          <form onSubmit={e => e.preventDefault()} className="border-b border-primary/20 flex items-center">
            <input type="email" placeholder="E-MAIL ADDRESS" required
              className="bg-transparent border-none w-full font-label text-xs tracking-widest focus:outline-none focus:ring-0 p-3 text-on-surface placeholder:text-on-surface-variant/40" />
            <button type="submit" className="material-symbols-outlined text-primary px-2">arrow_forward</button>
          </form>
        </div>
      </section>
    </div>
  );
}
