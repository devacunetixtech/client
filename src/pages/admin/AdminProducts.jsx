import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { productsAPI } from '../../services/api.js';
import { fmt } from '../../store/index.js';
import toast from 'react-hot-toast';

const CATS = ['Living Room','Bedroom','Dining','Office','Outdoor','Lighting','Decor'];
const MATS = ['Solid Oak','Walnut Wood','Teak','Mahogany','Rattan','Velvet','Leather','Marble','Pine','Iroko'];

// ── PRODUCTS LIST ─────────────────────────
export function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const p = { limit:50 };
      if (search) p.search = search;
      if (category) p.category = category;
      const { data } = await productsAPI.getAll(p);
      setProducts(data.products); setTotal(data.total);
    } catch {}
    setLoading(false);
  };
  useEffect(() => { load(); }, [search, category]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try { await productsAPI.delete(id); toast.success('Product deleted'); load(); }
    catch { toast.error('Delete failed'); }
    setDeleting(null);
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl text-on-surface">Products</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">{total} products in inventory</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary gap-2">
          <span className="material-symbols-outlined text-[16px]">add</span>Add Product
        </Link>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
            className="pl-9 py-2.5 bg-surface-container-lowest border-b border-outline-variant/40 font-body text-sm text-on-surface focus:outline-none focus:border-primary w-full transition-colors" />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)}
          className="bg-surface-container-lowest border-b border-outline-variant/40 py-2.5 px-3 font-body text-sm text-on-surface focus:outline-none focus:border-primary cursor-pointer min-w-[160px]">
          <option value="">All Categories</option>
          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-surface-container-lowest overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full font-body text-sm">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant/15">
                {['Product','Category','Price','Stock','Featured','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3.5 font-label text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(5)].map((_,i) => (
                <tr key={i} className="border-b border-outline-variant/10">
                  {[...Array(6)].map((_,j) => <td key={j} className="px-4 py-4"><div className="h-3 bg-surface-container-high animate-pulse rounded" /></td>)}
                </tr>
              )) : products.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-on-surface-variant text-sm">No products found</td></tr>
              ) : products.map(p => (
                <tr key={p._id} className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-surface-container-low overflow-hidden shrink-0">
                        {p.images?.[0]?.url && <img src={p.images[0].url} alt="" className="w-full h-full object-cover p-0.5" />}
                      </div>
                      <div>
                        <p className="font-label text-xs font-medium text-on-surface">{p.name}</p>
                        <p className="font-body text-[11px] text-on-surface-variant">{p.material}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-body text-xs text-on-surface-variant">{p.category}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-label text-xs font-semibold text-primary">{fmt(p.discountPrice||p.price)}</p>
                    {p.discountPrice && <p className="font-body text-[11px] text-error line-through">{fmt(p.price)}</p>}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`font-label text-[10px] uppercase tracking-wider px-2 py-1 ${p.stock===0?'bg-error-container text-error':p.stock<=5?'bg-tertiary-container/30 text-tertiary':'bg-primary-container/20 text-primary'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="material-symbols-outlined text-[18px]"
                      style={{ color:p.featured?'#c9a96e':'#c1c8c3', fontVariationSettings:p.featured?"'FILL' 1":"'FILL' 0" }}>
                      star
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-4">
                      <Link to={`/admin/products/${p._id}/edit`}
                        className="flex items-center gap-1 font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-[13px]">edit</span>Edit
                      </Link>
                      <button onClick={() => handleDelete(p._id, p.name)} disabled={deleting===p._id}
                        className="flex items-center gap-1 font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-error transition-colors disabled:opacity-40">
                        <span className="material-symbols-outlined text-[13px]">delete</span>Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── PRODUCT FORM ──────────────────────────
const EMPTY = { name:'',description:'',price:'',discountPrice:'',category:'Living Room',material:'',stock:'',featured:false,bestseller:false,dimensions:{width:'',height:'',depth:'',weight:''},tags:'',colors:'' };

export function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState(EMPTY);
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    productsAPI.getOne(id).then(r => {
      const p = r.data;
      setForm({ name:p.name, description:p.description, price:p.price, discountPrice:p.discountPrice||'', category:p.category, material:p.material||'', stock:p.stock, featured:p.featured, bestseller:p.bestseller, dimensions:p.dimensions||EMPTY.dimensions, tags:p.tags?.join(', ')||'', colors:p.colors?.join(', ')||'' });
      setExistingImages(p.images||[]);
      setFetching(false);
    }).catch(() => navigate('/admin/products'));
  }, [id]);

  const sf = (k,v) => setForm(f => ({...f,[k]:v}));
  const sd = (k,v) => setForm(f => ({...f,dimensions:{...f.dimensions,[k]:v}}));

  const handleImages = e => {
    const files = Array.from(e.target.files);
    setNewFiles(p => [...p,...files]);
    files.forEach(f => { const r = new FileReader(); r.onload = ev => setPreviews(p => [...p,ev.target.result]); r.readAsDataURL(f); });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { ...form, price:Number(form.price), discountPrice:form.discountPrice?Number(form.discountPrice):null, stock:Number(form.stock), tags:form.tags.split(',').map(t=>t.trim()).filter(Boolean), colors:form.colors.split(',').map(c=>c.trim()).filter(Boolean), existingImages };
      const fd = new FormData();
      fd.append('data', JSON.stringify(data));
      newFiles.forEach(f => fd.append('images', f));
      if (isEdit) { await productsAPI.update(id, fd); toast.success('Product updated'); }
      else { await productsAPI.create(fd); toast.success('Product created'); }
      navigate('/admin/products');
    } catch(err) { toast.error(err.message||'Save failed'); }
    setLoading(false);
  };

  if (fetching) return <div className="text-center py-20 text-on-surface-variant">Loading…</div>;

  const IL = ({ label, children, col2 }) => (
    <div className={col2 ? 'sm:col-span-2' : ''}>
      <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">{label}</label>
      {children}
    </div>
  );
  const inputCls = "w-full bg-transparent border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/40";

  return (
    <div>
      <div className="mb-8">
        <button onClick={() => navigate('/admin/products')}
          className="flex items-center gap-2 font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary mb-5 transition-colors">
          <span className="material-symbols-outlined text-[15px]">arrow_back</span>Back
        </button>
        <h1 className="font-display text-3xl text-on-surface">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-5">
            {/* Basic */}
            <div className="bg-surface-container-lowest p-6">
              <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-6 pb-3 border-b border-outline-variant/10">Basic Information</h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <IL label="Product Name *" col2><input required value={form.name} onChange={e=>sf('name',e.target.value)} placeholder="Meridian Lounge Chair" className={inputCls} /></IL>
                <IL label="Description *" col2><textarea required rows={4} value={form.description} onChange={e=>sf('description',e.target.value)} placeholder="Describe the product…" className={`${inputCls} resize-none`} /></IL>
                <IL label="Price (₦) *"><input type="number" required min="0" value={form.price} onChange={e=>sf('price',e.target.value)} placeholder="85000" className={inputCls} /></IL>
                <IL label="Sale Price (₦)"><input type="number" min="0" value={form.discountPrice} onChange={e=>sf('discountPrice',e.target.value)} placeholder="Optional" className={inputCls} /></IL>
                <IL label="Category *">
                  <select required value={form.category} onChange={e=>sf('category',e.target.value)} className={`${inputCls} cursor-pointer`}>
                    {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </IL>
                <IL label="Material">
                  <select value={form.material} onChange={e=>sf('material',e.target.value)} className={`${inputCls} cursor-pointer`}>
                    <option value="">Select material</option>
                    {MATS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </IL>
                <IL label="Stock *"><input type="number" required min="0" value={form.stock} onChange={e=>sf('stock',e.target.value)} placeholder="0" className={inputCls} /></IL>
                <IL label="Tags (comma-separated)"><input value={form.tags} onChange={e=>sf('tags',e.target.value)} placeholder="modern, oak, living room" className={inputCls} /></IL>
                <IL label="Colours (comma-separated)" col2><input value={form.colors} onChange={e=>sf('colors',e.target.value)} placeholder="Forest Green, Ivory" className={inputCls} /></IL>
              </div>
            </div>

            {/* Dimensions */}
            <div className="bg-surface-container-lowest p-6">
              <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-6 pb-3 border-b border-outline-variant/10">Dimensions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {[['Width','width','120cm'],['Height','height','85cm'],['Depth','depth','80cm'],['Weight','weight','22kg']].map(([l,k,p]) => (
                  <div key={k}>
                    <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">{l}</label>
                    <input value={form.dimensions[k]} onChange={e=>sd(k,e.target.value)} placeholder={p} className={inputCls} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="space-y-5">
            {/* Images */}
            <div className="bg-surface-container-lowest p-6">
              <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4">Images</h2>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {existingImages.map((img,i) => (
                  <div key={i} className="relative aspect-square bg-surface-container-low overflow-hidden">
                    <img src={img.url} alt="" className="w-full h-full object-cover p-1" />
                    <button type="button" onClick={() => setExistingImages(imgs => imgs.filter((_,j)=>j!==i))}
                      className="absolute top-1 right-1 bg-on-surface/60 w-5 h-5 flex items-center justify-center text-surface hover:bg-on-surface/80">
                      <span className="material-symbols-outlined text-[11px]">close</span>
                    </button>
                  </div>
                ))}
                {previews.map((src,i) => (
                  <div key={`new-${i}`} className="relative aspect-square bg-surface-container-low overflow-hidden">
                    <img src={src} alt="" className="w-full h-full object-cover p-1" />
                    <button type="button" onClick={() => { setNewFiles(f=>f.filter((_,j)=>j!==i)); setPreviews(p=>p.filter((_,j)=>j!==i)); }}
                      className="absolute top-1 right-1 bg-on-surface/60 w-5 h-5 flex items-center justify-center text-surface hover:bg-on-surface/80">
                      <span className="material-symbols-outlined text-[11px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
              <label className="flex flex-col items-center justify-center gap-2 py-8 border border-dashed border-outline-variant/40 cursor-pointer hover:border-primary transition-colors bg-surface-container-low">
                <span className="material-symbols-outlined text-on-surface-variant text-[24px]">cloud_upload</span>
                <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">Upload Images</span>
                <span className="font-body text-[10px] text-on-surface-variant/50">JPG, PNG, WebP · 10MB max</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
            </div>

            {/* Options */}
            <div className="bg-surface-container-lowest p-6">
              <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4">Visibility</h2>
              {[{k:'featured',l:'Featured Product',d:'Show in homepage featured section'},{k:'bestseller',l:'Bestseller',d:'Show in bestsellers section'}].map(opt => (
                <label key={opt.k} className="flex items-start gap-3 mb-4 cursor-pointer group">
                  <div onClick={() => sf(opt.k, !form[opt.k])}
                    className={`w-5 h-5 border-2 flex items-center justify-center mt-0.5 shrink-0 transition-colors cursor-pointer ${form[opt.k]?'bg-primary border-primary':'border-outline-variant group-hover:border-primary'}`}>
                    {form[opt.k] && <span className="material-symbols-outlined text-on-primary text-[14px]" style={{fontVariationSettings:"'FILL' 1"}}>check</span>}
                  </div>
                  <div>
                    <p className="font-label text-xs font-medium text-on-surface">{opt.l}</p>
                    <p className="font-body text-[11px] text-on-surface-variant">{opt.d}</p>
                  </div>
                </label>
              ))}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
              {loading ? 'Saving…' : (isEdit ? 'Update Product' : 'Create Product')}
            </button>
            <button type="button" onClick={() => navigate('/admin/products')}
              className="w-full text-center font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-error transition-colors py-2">
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
