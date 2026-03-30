import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { productsAPI } from '../services/api.js';
import { ProductCard, ProductCardSkeleton, EmptyState } from '../components/ui/index.jsx';

const CATS = ['Living Room','Bedroom','Dining','Office','Outdoor','Lighting','Decor'];
const MATS = ['Solid Oak','Walnut Wood','Teak','Mahogany','Rattan','Velvet','Leather','Marble','Pine','Iroko'];
const SORTS = [
  { v:'newest', l:'Newest' },
  { v:'price-asc', l:'Price: Low → High' },
  { v:'price-desc', l:'Price: High → Low' },
  { v:'popular', l:'Most Popular' },
];

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = params.get('category') || '';
  const sort     = params.get('sort') || 'newest';
  const page     = parseInt(params.get('page') || '1');
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const material = params.get('material') || '';
  const search   = params.get('search') || '';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = { sort, page, limit: 12 };
      if (category) p.category = category;
      if (minPrice) p.minPrice = minPrice;
      if (maxPrice) p.maxPrice = maxPrice;
      if (material) p.material = material;
      if (search)   p.search   = search;
      if (params.get('featured'))   p.featured   = 'true';
      if (params.get('bestseller')) p.bestseller = 'true';
      const r = await productsAPI.getAll(p);
      setProducts(r.data.products);
      setTotal(r.data.total);
      setPages(r.data.pages);
    } catch { setProducts([]); }
    setLoading(false);
  }, [category, sort, page, minPrice, maxPrice, material, search, params]);

  useEffect(() => { load(); }, [load]);

  const set = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    p.delete('page');
    setParams(p);
  };
  const clearAll = () => setParams({});
  const hasFilters = !!(category || minPrice || maxPrice || material);

  const pageTitle = search ? `"${search}"` : category || (params.get('featured') ? 'New Arrivals' : params.get('bestseller') ? 'Bestsellers' : 'The Collection');

  return (
    <div className="bg-surface min-h-screen">
      {/* Page header */}
      <div className="bg-surface-container-low py-16 px-8 lg:px-12 mb-0">
        <div className="max-w-screen-2xl mx-auto">
          <span className="eyebrow block mb-3">Discover</span>
          <h1 className="font-display text-4xl lg:text-6xl">{pageTitle}</h1>
          {search && <p className="text-on-surface-variant font-body text-sm mt-2">{total} result{total !== 1 ? 's' : ''} found</p>}
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-8 lg:px-12 py-14 flex gap-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-52 shrink-0 pt-1">
          <FilterPanel category={category} material={material} minPrice={minPrice} maxPrice={maxPrice} set={set} clearAll={clearAll} hasFilters={hasFilters} />
        </aside>

        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex justify-between items-center mb-10 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setFiltersOpen(!filtersOpen)}
                className="lg:hidden flex items-center gap-2 font-label text-xs uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/30 pb-1 hover:text-primary hover:border-primary transition-all">
                <span className="material-symbols-outlined text-[16px]">tune</span>
                Filters {hasFilters && `(${[category,material,minPrice||maxPrice].filter(Boolean).length})`}
              </button>
              {!loading && <span className="font-body text-sm text-on-surface-variant">{total} pieces</span>}
            </div>
            <select value={sort} onChange={e => set('sort', e.target.value)}
              className="bg-transparent border-b border-outline-variant/40 font-label text-xs uppercase tracking-wider text-on-surface-variant focus:outline-none focus:border-primary pb-1 cursor-pointer pr-6">
              {SORTS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>

          {/* Active filters */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 mb-8">
              {[category && {k:'category',l:category}, material && {k:'material',l:material}, (minPrice||maxPrice) && {k:'price',l:`₦${minPrice||0}–₦${maxPrice||'∞'}`}].filter(Boolean).map(f => (
                <span key={f.k} className="bg-primary-container text-on-primary-container font-label text-[10px] uppercase tracking-wider px-3 py-1.5 flex items-center gap-2">
                  {f.l}
                  <button onClick={() => { if(f.k==='price'){set('minPrice','');set('maxPrice','');}else set(f.k,''); }}
                    className="material-symbols-outlined text-[12px]">close</button>
                </span>
              ))}
              <button onClick={clearAll} className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors underline underline-offset-2">Clear all</button>
            </div>
          )}

          {/* Mobile filters */}
          {filtersOpen && (
            <div className="lg:hidden bg-surface-container-low p-6 mb-8">
              <FilterPanel category={category} material={material} minPrice={minPrice} maxPrice={maxPrice} set={set} clearAll={clearAll} hasFilters={hasFilters} />
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_,i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <EmptyState icon="🪑" title="No pieces found"
              message="Try adjusting your filters or explore the full collection."
              action={{ to:'/shop', label:'Browse All' }} />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-16">
              {[...Array(pages)].map((_,i) => (
                <button key={i} onClick={() => set('page', String(i+1))}
                  className={`w-10 h-10 font-label text-xs transition-all duration-300 ${
                    page===i+1 ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                  }`}>
                  {i+1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterPanel({ category, material, minPrice, maxPrice, set, clearAll, hasFilters }) {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <span className="font-label text-xs uppercase tracking-[0.2em] text-primary font-semibold">Filters</span>
        {hasFilters && <button onClick={clearAll} className="font-label text-[10px] text-on-surface-variant hover:text-primary transition-colors">Clear</button>}
      </div>

      <div>
        <p className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-semibold">Category</p>
        <div className="space-y-1">
          {CATS.map(c => (
            <button key={c} onClick={() => set('category', category===c?'':c)}
              className={`block w-full text-left py-2 font-body text-sm border-l-2 pl-3 transition-all duration-200 ${
                category===c ? 'border-primary text-primary font-medium' : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-outline-variant'
              }`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-semibold">Price (₦)</p>
        <div className="flex gap-3 items-center">
          <input type="number" placeholder="Min" value={minPrice} onChange={e => set('minPrice', e.target.value)}
            className="w-full bg-transparent border-b border-outline-variant/40 py-2 text-xs font-label text-on-surface focus:outline-none focus:border-primary placeholder:text-on-surface-variant/40 transition-colors" />
          <span className="text-outline-variant text-xs">—</span>
          <input type="number" placeholder="Max" value={maxPrice} onChange={e => set('maxPrice', e.target.value)}
            className="w-full bg-transparent border-b border-outline-variant/40 py-2 text-xs font-label text-on-surface focus:outline-none focus:border-primary placeholder:text-on-surface-variant/40 transition-colors" />
        </div>
      </div>

      <div>
        <p className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-semibold">Material</p>
        <div className="space-y-1">
          {MATS.map(m => (
            <button key={m} onClick={() => set('material', material===m?'':m)}
              className={`block w-full text-left py-2 font-body text-sm border-l-2 pl-3 transition-all duration-200 ${
                material===m ? 'border-primary text-primary font-medium' : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-outline-variant'
              }`}>
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
