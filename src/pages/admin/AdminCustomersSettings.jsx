import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api.js';
import { fmt } from '../../store/index.js';
import { StatusBadge } from '../../components/ui/index.jsx';
import toast from 'react-hot-toast';

// ── CUSTOMERS ─────────────────────────────
export function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [orderCache, setOrderCache] = useState({});
  const [loadingOrders, setLoadingOrders] = useState(null);

  useEffect(() => {
    adminAPI.getCustomers().then(r => setCustomers(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggle = async email => {
    if (expanded === email) { setExpanded(null); return; }
    setExpanded(email);
    if (orderCache[email]) return;
    setLoadingOrders(email);
    try { const { data } = await adminAPI.getCustomerOrders(email); setOrderCache(c => ({...c,[email]:data})); }
    catch {}
    setLoadingOrders(null);
  };

  const filtered = search
    ? customers.filter(c => c.email.toLowerCase().includes(search.toLowerCase()) || c.name?.toLowerCase().includes(search.toLowerCase()))
    : customers;

  return (
    <div>
      <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl text-on-surface">Customers</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">{customers.length} total customers</p>
        </div>
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers…"
            className="pl-9 py-2.5 bg-surface-container-lowest border-b border-outline-variant/40 font-body text-sm text-on-surface focus:outline-none focus:border-primary w-60 transition-colors" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { l:'Customers', v:customers.length },
          { l:'Total Orders', v:customers.reduce((s,c) => s+(c.orderCount||0), 0) },
          { l:'Revenue', v:fmt(customers.reduce((s,c) => s+(c.totalSpent||0), 0)) },
        ].map((s,i) => (
          <div key={i} className="bg-surface-container-lowest p-5 border-t-2 border-primary">
            <span className="eyebrow block mb-1">{s.l}</span>
            <p className="font-display text-2xl text-on-surface">{s.v}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface-container-lowest">
        {loading ? <div className="text-center py-12 text-on-surface-variant font-body text-sm">Loading customers…</div>
        : filtered.length === 0 ? <div className="text-center py-16 text-on-surface-variant font-body text-sm">No customers found</div>
        : filtered.map((customer, idx) => (
          <div key={customer.email} className={idx < filtered.length-1 ? 'border-b border-outline-variant/10' : ''}>
            <div onClick={() => toggle(customer.email)}
              className="flex items-center gap-4 px-6 py-5 cursor-pointer hover:bg-surface-container-low transition-colors">
              <div className="w-10 h-10 bg-primary flex items-center justify-center text-on-primary font-label text-sm font-bold shrink-0">
                {(customer.name?.[0] || customer.email[0]).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-label text-sm font-medium text-on-surface">{customer.name||'—'}</p>
                <p className="font-body text-xs text-on-surface-variant truncate">{customer.email}</p>
              </div>
              <div className="text-center hidden sm:block min-w-[60px]">
                <p className="font-label text-base font-semibold text-primary">{customer.orderCount}</p>
                <span className="font-label text-[9px] uppercase tracking-wider text-on-surface-variant">Orders</span>
              </div>
              <div className="text-center hidden md:block min-w-[100px]">
                <p className="font-label text-sm font-semibold text-primary">{fmt(customer.totalSpent)}</p>
                <span className="font-label text-[9px] uppercase tracking-wider text-on-surface-variant">Spent</span>
              </div>
              <div className="text-right hidden lg:block min-w-[80px]">
                <p className="font-body text-xs text-on-surface-variant">Last order</p>
                <p className="font-label text-xs text-on-surface">
                  {customer.lastOrder ? new Date(customer.lastOrder).toLocaleDateString('en-NG',{day:'numeric',month:'short'}) : '—'}
                </p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                {expanded===customer.email ? 'expand_less' : 'expand_more'}
              </span>
            </div>

            {expanded === customer.email && (
              <div className="bg-surface-container-low px-6 pb-5 pt-0">
                <span className="eyebrow block pt-4 pb-3">Order History</span>
                {loadingOrders===customer.email ? (
                  <p className="font-body text-sm text-on-surface-variant py-3">Loading…</p>
                ) : (orderCache[customer.email]||[]).length===0 ? (
                  <p className="font-body text-sm text-on-surface-variant py-3">No orders</p>
                ) : (orderCache[customer.email]||[]).map(order => (
                  <div key={order._id} className="flex flex-wrap items-center gap-4 bg-surface-container-lowest px-5 py-3.5 mb-2">
                    <span className="font-label text-xs font-bold text-primary min-w-[130px]">{order.orderId}</span>
                    <span className="font-body text-xs text-on-surface-variant">
                      {new Date(order.createdAt).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'})}
                    </span>
                    <span className="font-body text-xs text-on-surface-variant flex-1">{order.items.length} item{order.items.length!==1?'s':''}</span>
                    <StatusBadge status={order.status} />
                    <span className="font-label text-sm font-semibold text-primary ml-auto">{fmt(order.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SETTINGS ──────────────────────────────
export function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminAPI.getSettings().then(r => setSettings(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const set = (k,v) => setSettings(s => ({...s,[k]:v}));
  const setFee = (loc,val) => setSettings(s => ({...s,deliveryFees:{...s.deliveryFees,[loc]:val===''?'':Number(val)}}));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try { await adminAPI.updateSettings(settings); toast.success('Settings saved'); }
    catch { toast.error('Save failed'); }
    setSaving(false);
  };

  if (loading) return <div className="text-center py-20 text-on-surface-variant">Loading settings…</div>;
  if (!settings) return null;

  const inputCls = "w-full bg-transparent border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/40";
  const IL = ({ label, children }) => (
    <div className="mb-5">
      <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">{label}</label>
      {children}
    </div>
  );
  const Section = ({ title, children }) => (
    <div className="bg-surface-container-lowest p-6 mb-5">
      <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-6 pb-3 border-b border-outline-variant/10">{title}</h2>
      {children}
    </div>
  );

  return (
    <div>
      <h1 className="font-display text-3xl text-on-surface mb-2">Settings</h1>
      <p className="font-body text-sm text-on-surface-variant mb-8">Manage store configuration and delivery fees</p>

      <form onSubmit={handleSave}>
        <div className="grid lg:grid-cols-2 gap-5">
          <div>
            <Section title="Store Information">
              <IL label="Store Name"><input value={settings.storeName||''} onChange={e=>set('storeName',e.target.value)} className={inputCls} /></IL>
              <IL label="Store Email"><input type="email" value={settings.storeEmail||''} onChange={e=>set('storeEmail',e.target.value)} className={inputCls} /></IL>
              <IL label="Phone Number"><input value={settings.storePhone||''} onChange={e=>set('storePhone',e.target.value)} placeholder="+234 800 000 0000" className={inputCls} /></IL>
              <IL label="WhatsApp Number"><input value={settings.whatsappNumber||''} onChange={e=>set('whatsappNumber',e.target.value)} placeholder="2348001234567 (no spaces)" className={inputCls} /></IL>
              <IL label="Store Address"><textarea rows={2} value={settings.storeAddress||''} onChange={e=>set('storeAddress',e.target.value)} className={`${inputCls} resize-none`} /></IL>
            </Section>

            <Section title="Social Media">
              {[['Instagram','instagram'],['Facebook','facebook'],['Twitter/X','twitter']].map(([label,key]) => (
                <IL key={key} label={`${label} URL`}>
                  <input value={settings.socialLinks?.[key]||''} onChange={e=>set('socialLinks',{...settings.socialLinks,[key]:e.target.value})}
                    placeholder={`https://${key}.com/arborandco`} className={inputCls} />
                </IL>
              ))}
            </Section>
          </div>

          <div>
            <Section title="Delivery Fees by Location">
              <div className="flex items-center gap-2 mb-5 bg-primary-container/10 px-4 py-3">
                <span className="material-symbols-outlined text-primary text-[16px] shrink-0">info</span>
                <p className="font-body text-xs text-primary">These fees are validated server-side. Customers cannot bypass them.</p>
              </div>
              <div className="space-y-4">
                {Object.entries(settings.deliveryFees||{}).map(([loc,fee]) => (
                  <div key={loc} className="flex items-center gap-3">
                    <span className="font-body text-sm text-on-surface w-32 shrink-0">{loc}</span>
                    <div className="relative flex-1">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 font-body text-sm text-on-surface-variant pb-3">₦</span>
                      <input type="number" min="0" value={fee} onChange={e=>setFee(loc,e.target.value)}
                        className="w-full bg-transparent border-b border-outline-variant/40 py-3 pl-5 font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-5 border-t border-outline-variant/10">
                <IL label="Free Delivery Threshold (₦)">
                  <div className="relative">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 font-body text-sm text-on-surface-variant pb-3">₦</span>
                    <input type="number" min="0" value={settings.freeDeliveryThreshold||200000} onChange={e=>set('freeDeliveryThreshold',Number(e.target.value))}
                      className="w-full bg-transparent border-b border-outline-variant/40 py-3 pl-5 font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <p className="font-body text-xs text-on-surface-variant mt-2">Orders above {fmt(settings.freeDeliveryThreshold||200000)} get free delivery</p>
                </IL>
              </div>
            </Section>

            <Section title="Inventory Alerts">
              <IL label="Low Stock Threshold">
                <input type="number" min="1" value={settings.lowStockThreshold||5} onChange={e=>set('lowStockThreshold',Number(e.target.value))}
                  className={`${inputCls} w-24`} />
                <p className="font-body text-xs text-on-surface-variant mt-2">Products with {settings.lowStockThreshold||5} or fewer units trigger alerts</p>
              </IL>
            </Section>
          </div>
        </div>

        <div className="flex justify-end mt-2">
          <button type="submit" disabled={saving} className="btn-primary gap-2 disabled:opacity-50">
            <span className="material-symbols-outlined text-[16px]">save</span>
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
