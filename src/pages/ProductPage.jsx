import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsAPI } from '../services/api.js';
import { useCartStore, useWishlistStore, fmt } from '../store/index.js';
import { ProductCard, Breadcrumb } from '../components/ui/index.jsx';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const { slug } = useParams();
  const { addItem } = useCartStore();
  const { toggle, has } = useWishlistStore();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');

  useEffect(() => {
    setLoading(true); setImgIdx(0); setQty(1);
    productsAPI.getOne(slug).then(async r => {
      setProduct(r.data);
      const rel = await productsAPI.getAll({ category: r.data.category, limit: 4 });
      setRelated(rel.data.products.filter(p => p._id !== r.data._id).slice(0, 3));
    }).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  const addToCart = () => {
    for (let i = 0; i < qty; i++) addItem(product);
    toast.success(`${qty}× ${product.name} added`, { icon: '🛒', style: { fontFamily: 'Manrope, sans-serif' } });
  };

  if (loading) return (
    <div className="max-w-screen-2xl mx-auto px-8 lg:px-12 py-16">
      <div className="grid lg:grid-cols-2 gap-16">
        <div className="aspect-square bg-surface-container-high animate-pulse" />
        <div className="space-y-5 pt-4">
          {[40,70,30,60,50,90].map((w,i) => <div key={i} className={`h-4 bg-surface-container-high animate-pulse w-[${w}%]`} />)}
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="text-center py-32">
      <p className="font-display text-4xl mb-6">Product Not Found</p>
      <Link to="/shop" className="btn-primary">Back to Collection</Link>
    </div>
  );

  const images = product.images?.length ? product.images : [{ url: null }];
  const price = product.discountPrice || product.price;
  const wishlisted = has(product._id);

  return (
    <div className="bg-surface">
      <div className="max-w-screen-2xl mx-auto px-8 lg:px-12 py-12">
        <Breadcrumb crumbs={[{to:'/',label:'Home'},{to:'/shop',label:'Collection'},{to:`/shop?category=${product.category}`,label:product.category},{label:product.name}]} />

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 mb-24">
          {/* ── Gallery ──────────────────── */}
          <div>
            <div className="relative bg-surface-container-low group overflow-hidden aspect-square mb-4">
              {images[imgIdx]?.url
                ? <img src={images[imgIdx].url} alt={product.name}
                    className="w-full h-full object-cover p-8 transition-transform duration-700 group-hover:scale-105" />
                : <div className="w-full h-full flex items-center justify-center text-8xl">🪑</div>
              }
              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx(i => (i-1+images.length)%images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-surface/80 backdrop-blur-sm w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface">
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <button onClick={() => setImgIdx(i => (i+1)%images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-surface/80 backdrop-blur-sm w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface">
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {images.map((img,i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`w-20 h-20 shrink-0 overflow-hidden transition-all ${i===imgIdx ? 'ring-2 ring-primary ring-offset-2' : 'opacity-60 hover:opacity-100'}`}>
                    {img.url ? <img src={img.url} alt="" className="w-full h-full object-cover p-2 bg-surface-container-low" /> : <div className="w-full h-full bg-surface-container-high" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ──────────────── */}
          <div className="pt-2">
            <span className="eyebrow block mb-4">{product.category}</span>
            <h1 className="font-display text-4xl lg:text-5xl text-on-surface mb-5 leading-tight">{product.name}</h1>

            <div className="flex items-center gap-5 mb-7">
              <span className="font-body text-sm tracking-widest uppercase text-primary">{fmt(price)}</span>
              {product.discountPrice && (
                <>
                  <span className="font-body text-sm text-on-surface-variant/50 line-through">{fmt(product.price)}</span>
                  <span className="bg-primary text-on-primary font-label text-[9px] tracking-widest uppercase px-2.5 py-1">Sale</span>
                </>
              )}
            </div>

            <p className="font-body text-sm text-on-surface-variant leading-loose mb-8">{product.description}</p>

            {/* Specs */}
            {(product.material || product.dimensions?.width) && (
              <div className="bg-surface-container-low p-6 mb-8 grid grid-cols-2 gap-5">
                {product.material && (
                  <div>
                    <span className="eyebrow block mb-1.5">Material</span>
                    <p className="font-body text-sm font-medium text-on-surface">{product.material}</p>
                  </div>
                )}
                {product.dimensions?.width && (
                  <div>
                    <span className="eyebrow block mb-1.5">Dimensions</span>
                    <p className="font-body text-xs text-on-surface-variant">
                      W {product.dimensions.width} · H {product.dimensions.height} · D {product.dimensions.depth}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Colours */}
            {product.colors?.length > 0 && (
              <div className="mb-7">
                <span className="eyebrow block mb-3">Available Colourways</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(c => (
                    <span key={c} className="bg-surface-container-high font-label text-[10px] uppercase tracking-wider px-3 py-1.5 text-on-surface-variant">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Stock */}
            <p className={`font-label text-xs uppercase tracking-wider mb-6 ${product.stock===0?'text-error':product.stock<=5?'text-tertiary-container':'text-primary-container'}`}>
              {product.stock===0 ? '✗ Out of stock' : product.stock<=5 ? `⚠ Only ${product.stock} left` : `✓ In stock`}
            </p>

            {/* Add to cart */}
            {product.stock > 0 && (
              <div className="flex flex-wrap gap-4 mb-10">
                <div className="flex items-center border-b border-outline-variant/40">
                  <button onClick={() => setQty(q => Math.max(1,q-1))}
                    className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[18px]">remove</span>
                  </button>
                  <span className="w-12 text-center font-label text-sm">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock,q+1))}
                    className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
                </div>
                <button onClick={addToCart} className="btn-primary flex-1 min-w-[180px]">
                  <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                  Add to Cart
                </button>
                <button onClick={() => { toggle(product._id); toast(wishlisted?'Removed':'Saved to wishlist',{icon:wishlisted?'💔':'❤️',style:{fontFamily:'Manrope,sans-serif'}}); }}
                  className="w-11 h-11 flex items-center justify-center border-b border-outline-variant/40 hover:border-primary transition-colors">
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: wishlisted ? "'FILL' 1" : "'FILL' 0" }}>
                    {wishlisted ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
              </div>
            )}

            {/* Perks */}
            <div className="grid grid-cols-2 gap-4 pt-8 border-t border-outline-variant/15">
              {[
                ['local_shipping','Nationwide Delivery','2–7 working days'],
                ['verified','2-Year Warranty','On all furniture'],
                ['autorenew','14-Day Returns','Hassle-free policy'],
                ['straighten','Custom Sizing','Contact us to order'],
              ].map(([icon,title,sub]) => (
                <div key={icon} className="flex gap-3 items-start">
                  <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">{icon}</span>
                  <div>
                    <p className="font-label text-xs font-semibold text-on-surface">{title}</p>
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs ─────────────────────── */}
        <div className="border-t border-outline-variant/15 pt-14 mb-24">
          <div className="flex gap-8 mb-10">
            {['description','dimensions','care'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`font-label text-xs uppercase tracking-[0.2em] pb-3 border-b-2 transition-all ${
                  tab===t ? 'border-primary text-primary font-semibold' : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}>
                {t}
              </button>
            ))}
          </div>
          <div className="max-w-2xl font-body text-sm text-on-surface-variant leading-loose">
            {tab==='description' && <p>{product.description}</p>}
            {tab==='dimensions' && (product.dimensions
              ? <table className="w-full">{Object.entries(product.dimensions).filter(([,v])=>v).map(([k,v])=>(
                  <tr key={k} className="border-b border-outline-variant/15">
                    <td className="py-3 pr-6 font-label text-[10px] uppercase tracking-widest text-on-surface-variant/70 w-28 capitalize">{k}</td>
                    <td className="py-3 font-body text-sm text-on-surface">{v}</td>
                  </tr>))}</table>
              : <p>Not available.</p>
            )}
            {tab==='care' && (
              <ul className="space-y-2">
                {['Wipe with a soft, damp cloth — avoid harsh chemicals.','Keep away from direct sunlight to prevent fading.','Use coasters and placemats to protect surfaces.','Tighten screws periodically to maintain stability.','For upholstered pieces, vacuum regularly and spot-clean spills immediately.'].map((t,i)=>(
                  <li key={i} className="flex gap-3"><span className="text-primary mt-1 shrink-0">·</span>{t}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Related ─────────────────── */}
        {related.length > 0 && (
          <div>
            <span className="eyebrow block mb-3">You May Also Like</span>
            <h2 className="font-display text-3xl mb-10">Related Pieces</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
