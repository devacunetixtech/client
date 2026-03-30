import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api.js';
import { fmt } from '../../store/index.js';
import { StatusBadge } from '../../components/ui/index.jsx';
import toast from 'react-hot-toast';

const STATUS_LIST = ['All','Pending','Processing','Shipped','Delivered','Cancelled'];
const STATUS_COLORS = { Pending:'#c9a96e', Processing:'#3b82f6', Shipped:'#8b5cf6', Delivered:'#163328', Cancelled:'#ba1a1a' };

// ── ORDERS LIST ───────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit:20 };
      if (statusFilter !== 'All') params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await adminAPI.getOrders(params);
      setOrders(data.orders); setTotal(data.total);
    } catch {}
    setLoading(false);
  };
  useEffect(() => { load(); }, [statusFilter, page]);

  const quickUpdate = async (id, status) => {
    try { await adminAPI.updateStatus(id, { status }); toast.success(`Updated to ${status}`); load(); }
    catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl text-on-surface">Orders</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">{total} total orders</p>
        </div>
        <form onSubmit={e => { e.preventDefault(); setPage(1); load(); }} className="flex">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">search</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders, customers…"
              className="pl-9 pr-4 py-2.5 bg-surface-container-lowest border-b border-outline-variant/40 font-body text-sm text-on-surface focus:outline-none focus:border-primary w-60 transition-colors" />
          </div>
          <button type="submit" className="bg-primary text-on-primary px-5 font-label text-[10px] uppercase tracking-widest hover:bg-primary-container transition-colors">Search</button>
        </form>
      </div>

      {/* Status tabs */}
      <div className="flex gap-0 border-b border-outline-variant/15 mb-6 overflow-x-auto">
        {STATUS_LIST.map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-5 py-3 font-label text-[10px] uppercase tracking-wider whitespace-nowrap transition-all border-b-2 -mb-px ${
              statusFilter===s ? 'border-primary text-primary font-semibold' : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}>
            {s}
          </button>
        ))}
      </div>

      <div className="bg-surface-container-lowest overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full font-body text-sm">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant/15">
                {['Order ID','Customer','Date','Items','Total','Status','Action'].map(h => (
                  <th key={h} className="text-left px-4 py-3.5 font-label text-[10px] uppercase tracking-[0.12em] text-on-surface-variant whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(5)].map((_,i) => (
                <tr key={i} className="border-b border-outline-variant/10">
                  {[...Array(7)].map((_,j) => <td key={j} className="px-4 py-4"><div className="h-3 bg-surface-container-high animate-pulse rounded w-20" /></td>)}
                </tr>
              )) : orders.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-on-surface-variant font-body text-sm">No orders found</td></tr>
              ) : orders.map(o => (
                <tr key={o._id} className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-4">
                    <Link to={`/admin/orders/${o._id}`} className="font-label text-xs font-bold text-primary hover:opacity-70">{o.orderId}</Link>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-label text-xs font-medium text-on-surface">{o.customer.name}</p>
                    <p className="font-body text-[11px] text-on-surface-variant">{o.customer.email}</p>
                  </td>
                  <td className="px-4 py-4 font-body text-xs text-on-surface-variant whitespace-nowrap">
                    {new Date(o.createdAt).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'})}
                  </td>
                  <td className="px-4 py-4 font-body text-xs text-on-surface-variant">{o.items.length}</td>
                  <td className="px-4 py-4 font-label text-xs font-semibold text-primary whitespace-nowrap">{fmt(o.total)}</td>
                  <td className="px-4 py-4">
                    <div className="relative inline-block">
                      <select value={o.status} onChange={e => quickUpdate(o._id, e.target.value)}
                        className="appearance-none pr-6 pl-2 py-1.5 font-label text-[10px] uppercase tracking-wider border-0 cursor-pointer outline-none"
                        style={{ backgroundColor:`${STATUS_COLORS[o.status]}18`, color:STATUS_COLORS[o.status] }}>
                        {STATUS_LIST.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <span className="material-symbols-outlined absolute right-1 top-1/2 -translate-y-1/2 text-[12px] pointer-events-none" style={{color:STATUS_COLORS[o.status]}}>expand_more</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Link to={`/admin/orders/${o._id}`} className="flex items-center gap-1 font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors">
                      <span className="material-symbols-outlined text-[13px]">open_in_new</span>View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 20 && (
          <div className="flex justify-center gap-2 p-5 border-t border-outline-variant/10">
            {[...Array(Math.ceil(total/20))].map((_,i) => (
              <button key={i} onClick={() => setPage(i+1)}
                className={`w-9 h-9 font-label text-xs transition-colors ${page===i+1?'bg-primary text-on-primary':'text-on-surface-variant hover:bg-surface-container-low'}`}>
                {i+1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── ORDER DETAIL ──────────────────────────
const PROG = ['Pending','Processing','Shipped','Delivered'];

export function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    adminAPI.getOrder(id).then(r => { setOrder(r.data); setNewStatus(r.data.status); })
      .catch(() => navigate('/admin/orders')).finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const { data } = await adminAPI.updateStatus(id, { status:newStatus, note });
      setOrder(data); setNote(''); toast.success('Status updated');
    } catch { toast.error('Update failed'); }
    setUpdating(false);
  };

  if (loading) return <div className="text-center py-20 text-on-surface-variant">Loading order…</div>;
  if (!order) return null;
  const stepIdx = PROG.indexOf(order.status);

  return (
    <div>
      <div className="mb-8">
        <button onClick={() => navigate('/admin/orders')}
          className="flex items-center gap-2 font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary mb-5 transition-colors">
          <span className="material-symbols-outlined text-[15px]">arrow_back</span>Back to Orders
        </button>
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <h1 className="font-display text-3xl text-on-surface">{order.orderId}</h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">{new Date(order.createdAt).toLocaleString('en-NG')}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-5">
        <div className="space-y-5">
          {/* Progress */}
          {order.status !== 'Cancelled' && (
            <div className="bg-surface-container-lowest p-6">
              <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-6">Order Progress</h2>
              <div className="relative flex justify-between">
                <div className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-surface-container-high" />
                <div className="absolute top-5 left-[10%] h-0.5 bg-primary transition-all duration-700"
                  style={{ width:stepIdx<0?'0%':`${(stepIdx/(PROG.length-1))*80}%` }} />
                {PROG.map((step,i) => {
                  const done = i <= stepIdx;
                  return (
                    <div key={step} className="flex flex-col items-center z-10 flex-1">
                      <div className={`w-10 h-10 flex items-center justify-center font-label text-xs font-bold transition-all ${done?'bg-primary text-on-primary':'bg-surface-container-high text-on-surface-variant'} ${i===stepIdx?'ring-4 ring-primary/20':''}`}>
                        {i+1}
                      </div>
                      <p className={`font-label text-[10px] uppercase tracking-wider mt-2 text-center ${done?'text-primary font-semibold':'text-on-surface-variant'}`}>{step}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="bg-surface-container-lowest p-6">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4">
              Items ({order.items.length})
            </h2>
            {order.items.map((item,i) => (
              <div key={i} className="flex items-center gap-4 py-3.5 border-b border-outline-variant/10 last:border-0">
                <div className="w-14 h-14 bg-surface-container-low overflow-hidden shrink-0">
                  {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover p-1" />}
                </div>
                <div className="flex-1">
                  <p className="font-label text-sm font-medium text-on-surface">{item.name}</p>
                  <p className="font-body text-xs text-on-surface-variant">Qty: {item.quantity} × {fmt(item.price)}</p>
                </div>
                <span className="font-label text-sm text-primary">{fmt(item.price*item.quantity)}</span>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t border-outline-variant/15 space-y-2">
              {[['Subtotal',fmt(order.subtotal)],[`Delivery (${order.deliveryLocation})`,order.deliveryFee===0?'FREE':fmt(order.deliveryFee)]].map(([k,v])=>(
                <div key={k} className="flex justify-between font-body text-sm">
                  <span className="text-on-surface-variant">{k}</span>
                  <span className={v==='FREE'?'text-primary font-medium':'text-on-surface'}>{v}</span>
                </div>
              ))}
              <div className="flex justify-between font-label text-sm font-semibold pt-2 border-t border-outline-variant/10">
                <span>Total</span><span className="text-primary">{fmt(order.total)}</span>
              </div>
            </div>
          </div>

          {/* History */}
          <div className="bg-surface-container-lowest p-6">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px]">history</span>Status History
            </h2>
            <div className="space-y-4">
              {order.statusHistory?.map((h,i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full mt-1 shrink-0" style={{ backgroundColor:STATUS_COLORS[h.status]||'#163328' }} />
                    {i<order.statusHistory.length-1 && <div className="w-px flex-1 bg-outline-variant/20 mt-1.5" />}
                  </div>
                  <div className="pb-4">
                    <p className="font-label text-xs font-semibold" style={{color:STATUS_COLORS[h.status]||'#163328'}}>{h.status}</p>
                    {h.note && <p className="font-body text-xs text-on-surface-variant mt-0.5">{h.note}</p>}
                    <p className="font-body text-[10px] text-on-surface-variant/50 mt-0.5">{new Date(h.timestamp).toLocaleString('en-NG')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Update */}
          <div className="bg-surface-container-lowest p-6">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4">Update Status</h2>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
              className="w-full bg-surface-container-low border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface focus:outline-none focus:border-primary mb-3 cursor-pointer">
              {STATUS_LIST.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Add a note (optional)…"
              className="w-full bg-surface-container-low border-b border-outline-variant/40 py-2 px-0 font-body text-sm text-on-surface focus:outline-none focus:border-primary mb-3 resize-none" />
            <button onClick={handleUpdate} disabled={updating} className="btn-primary w-full disabled:opacity-50">
              {updating ? 'Updating…' : 'Update Order'}
            </button>
          </div>
          {/* Customer */}
          <div className="bg-surface-container-lowest p-6">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px]">person</span>Customer
            </h2>
            <p className="font-label text-sm font-semibold text-on-surface">{order.customer.name}</p>
            <p className="font-body text-xs text-on-surface-variant mt-1">{order.customer.email}</p>
            <p className="font-body text-xs text-on-surface-variant">{order.customer.phone}</p>
          </div>
          {/* Address */}
          <div className="bg-surface-container-lowest p-6">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px]">location_on</span>Delivery
            </h2>
            <p className="font-body text-sm text-on-surface leading-relaxed">
              {order.shippingAddress.street}<br />{order.shippingAddress.city}, {order.shippingAddress.state}<br />Nigeria
            </p>
          </div>
          {/* Payment */}
          <div className="bg-surface-container-lowest p-6">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-4">Payment</h2>
            {[['Status',order.paymentStatus],['Reference',order.paymentReference||'N/A']].map(([k,v])=>(
              <div key={k} className="flex justify-between mb-2 font-body text-sm">
                <span className="text-on-surface-variant">{k}</span>
                <span className={`font-medium truncate max-w-[140px] text-right ${k==='Status'&&v==='Paid'?'text-primary':''}`}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
