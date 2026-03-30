import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/index.js';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const count = useCartStore(s => s.items.reduce((t,i) => t + i.quantity, 0));

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [location]);

  const handleSearch = e => {
    e.preventDefault();
    if (searchQ.trim()) navigate(`/shop?search=${encodeURIComponent(searchQ.trim())}`);
  };

  return (
    <>
      {/* Announcement bar */}
      <aside className="bg-primary text-on-primary py-2.5 text-center z-50 relative">
        <p className="font-label text-xs tracking-[0.2em] uppercase">Free delivery on orders over ₦200,000 · Lagos, Abuja & Ibadan</p>
      </aside>

      {/* Main nav */}
      <nav className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled ? 'bg-surface/90 glass-nav shadow-sm' : 'bg-surface/80 glass-nav'
      }`}>
        <div className="flex justify-between items-center px-8 lg:px-12 py-5 max-w-screen-2xl mx-auto">

          {/* Left links */}
          <div className="hidden lg:flex flex-1 gap-8 items-center">
            {[['Collections','/shop'],['Our Story','/about'],['Bespoke','/contact']].map(([l,to]) => (
              <Link key={to} to={to}
                className="font-headline italic text-sm text-on-surface-variant/70 hover:text-primary transition-colors duration-300 tracking-tight">
                {l}
              </Link>
            ))}
          </div>

          {/* Logo */}
          <Link to="/" className="flex-1 lg:text-center">
            <span className="font-serif text-2xl tracking-tighter text-primary">ARBOR & CO.</span>
          </Link>

          {/* Right */}
          <div className="flex flex-1 justify-end items-center gap-5">
            <button onClick={() => setSearchOpen(!searchOpen)}
              className="hidden lg:block material-symbols-outlined text-primary text-[20px] hover:scale-110 transition-transform duration-300">
              search
            </button>
            <Link to="/wishlist"
              className="hidden lg:block material-symbols-outlined text-primary text-[20px] hover:scale-110 transition-transform duration-300">
              favorite_border
            </Link>
            <Link to="/cart" className="relative">
              <span className="material-symbols-outlined text-primary text-[20px] hover:scale-110 transition-transform duration-300 block">shopping_bag</span>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-on-primary text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </Link>
            <Link to="/track-order" className="hidden lg:block font-label text-xs uppercase tracking-[0.15em] text-on-surface-variant/60 hover:text-primary transition-colors">
              Track
            </Link>
            <button className="lg:hidden material-symbols-outlined text-primary"
              onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? 'close' : 'menu'}
            </button>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="border-t border-outline-variant/20 bg-surface-container-low px-12 py-5">
            <form onSubmit={handleSearch} className="flex items-center gap-4 max-w-xl">
              <input autoFocus value={searchQ} onChange={e => setSearchQ(e.target.value)}
                placeholder="Search the collection..."
                className="input-underline flex-1 font-serif italic text-lg placeholder:font-label placeholder:not-italic placeholder:text-sm" />
              <button type="submit" className="material-symbols-outlined text-primary">arrow_forward</button>
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-surface-container-low border-t border-outline-variant/15 px-8 py-6 space-y-1 shadow-lg">
            {[['Collections','/shop'],['Our Story','/about'],['Bespoke','/contact'],['Track Order','/track-order'],['Wishlist','/wishlist']].map(([l,to]) => (
              <Link key={to} to={to}
                className="block py-3 font-label text-xs uppercase tracking-[0.2em] text-on-surface-variant border-b border-outline-variant/10 hover:text-primary transition-colors">
                {l}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}
