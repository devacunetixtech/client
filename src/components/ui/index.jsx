import { Link } from 'react-router-dom';
import { useCartStore, useWishlistStore, fmt } from '../../store/index.js';
import toast from 'react-hot-toast';

// ── ProductCard — Stitch editorial style ──
export function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem);
  const { toggle, has } = useWishlistStore();
  const wishlisted = has(product._id);
  const price = product.discountPrice || product.price;

  const handleCart = e => {
    e.preventDefault();
    if (product.stock === 0) return;
    addItem(product);
    toast.success(`${product.name} added`, { icon: '🛒', style: { fontFamily: 'Manrope, sans-serif', fontSize: '13px' } });
  };
  const handleWish = e => {
    e.preventDefault();
    toggle(product._id);
    toast(wishlisted ? 'Removed from wishlist' : 'Saved', { icon: wishlisted ? '💔' : '❤️', style: { fontFamily: 'Manrope, sans-serif', fontSize: '13px' } });
  };

  return (
    <Link to={`/shop/${product.slug || product._id}`} className="group flex flex-col">
      {/* Image */}
      <div className="product-img-wrap group aspect-[4/5] relative mb-6">
        {product.images?.[0]?.url
          ? <img src={product.images[0].url} alt={product.name} loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
          : <div className="w-full h-full flex items-center justify-center text-5xl">🪑</div>
        }
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.stock === 0 && <span className="bg-inverse-surface text-inverse-on-surface font-label text-[9px] tracking-widest uppercase px-2 py-1">Sold Out</span>}
          {product.stock > 0 && product.stock <= 5 && <span className="bg-tertiary-container text-on-tertiary-container font-label text-[9px] tracking-widest uppercase px-2 py-1">Low Stock</span>}
          {product.discountPrice && <span className="bg-primary text-on-primary font-label text-[9px] tracking-widest uppercase px-2 py-1">Sale</span>}
        </div>
        {/* Wishlist */}
        <button onClick={handleWish}
          className="absolute top-3 right-3 w-8 h-8 bg-surface/85 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-surface">
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: wishlisted ? "'FILL' 1" : "'FILL' 0" }}>
            {wishlisted ? 'favorite' : 'favorite_border'}
          </span>
        </button>
        {/* Add to cart */}
        <div className="absolute bottom-0 left-0 right-0 bg-primary/95 py-3 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button onClick={handleCart} disabled={product.stock === 0}
            className="text-on-primary font-label text-[10px] tracking-widest uppercase flex items-center gap-2 mx-auto disabled:opacity-40">
            <span className="material-symbols-outlined text-[14px]">shopping_bag</span>
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
      {/* Info */}
      <span className="eyebrow mb-1.5">{product.category}</span>
      <h3 className="font-display text-xl text-on-surface mb-2 leading-tight group-hover:text-primary transition-colors duration-300">
        {product.name}
      </h3>
      <div className="flex items-center gap-3 mt-auto">
        <span className="font-body text-sm tracking-widest uppercase text-primary">{fmt(price)}</span>
        {product.discountPrice && <span className="font-body text-xs text-on-surface-variant/50 line-through">{fmt(product.price)}</span>}
      </div>
    </Link>
  );
}

// ── Skeleton ──────────────────────────────
export function ProductCardSkeleton() {
  return (
    <div>
      <div className="aspect-[4/5] bg-surface-container-high animate-pulse mb-6" />
      <div className="h-3 w-16 bg-surface-container-high animate-pulse mb-2" />
      <div className="h-5 w-3/4 bg-surface-container-high animate-pulse mb-2" />
      <div className="h-4 w-20 bg-surface-container-high animate-pulse" />
    </div>
  );
}

// ── StatusBadge ───────────────────────────
export function StatusBadge({ status }) {
  const map = { Pending:'chip-pending', Processing:'chip-processing', Shipped:'chip-shipped', Delivered:'chip-delivered', Cancelled:'chip-cancelled' };
  return <span className={map[status] || 'chip-pending'}>{status}</span>;
}

// ── EmptyState ────────────────────────────
export function EmptyState({ icon, title, message, action }) {
  return (
    <div className="text-center py-24 px-4">
      <div className="text-5xl mb-5">{icon || '📦'}</div>
      <h3 className="font-display text-3xl text-on-surface mb-3">{title}</h3>
      <p className="font-body text-sm text-on-surface-variant mb-8 max-w-sm mx-auto">{message}</p>
      {action && <Link to={action.to} className="btn-primary">{action.label}</Link>}
    </div>
  );
}

// ── Breadcrumb ────────────────────────────
export function Breadcrumb({ crumbs }) {
  return (
    <nav className="flex flex-wrap items-center gap-2 font-label text-xs text-on-surface-variant/60 mb-10">
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-2">
          {c.to ? <Link to={c.to} className="hover:text-primary transition-colors">{c.label}</Link>
                : <span className="text-on-surface">{c.label}</span>}
          {i < crumbs.length - 1 && <span className="text-outline-variant">/</span>}
        </span>
      ))}
    </nav>
  );
}