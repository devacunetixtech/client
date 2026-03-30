import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api.js';
import { fmt } from '../../store/index.js';
import { StatusBadge } from '../../components/ui/index.jsx';

const STATUS_COLORS = { Pending:'#c9a96e', Processing:'#3b82f6', Shipped:'#8b5cf6', Delivered:'#163328', Cancelled:'#ba1a1a' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.dashboard().then(r => setStats(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_,i) => <div key={i} className="bg-surface-container-lowest h-28 animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl text-on-surface">Dashboard</h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          {new Date().toLocaleDateString('en-NG',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { l:'Total Orders', v:stats?.totalOrders??0, icon:'shopping_bag', c:'#163328', sub:'All time' },
          { l:'Revenue', v:fmt(stats?.revenue??0), icon:'trending_up', c:'#c9a96e', sub:'Paid orders' },
          { l:'Products', v:stats?.totalProducts??0, icon:'inventory_2', c:'#3b82f6', sub:'In inventory' },
          { l:'Low Stock', v:stats?.lowStockProducts?.length??0, icon:'warning', c:'#ba1a1a', sub:'Need restocking' },
        ].map((card,i) => (
          <div key={i} className="bg-surface-container-lowest p-6" style={{ borderTop:`3px solid ${card.c}` }}>
            <div className="flex justify-between items-start mb-4">
              <span className="font-label text-[10px] uppercase tracking-[0.15em] text-on-surface-variant">{card.l}</span>
              <span className="material-symbols-outlined text-[20px]" style={{ color:card.c }}>{card.icon}</span>
            </div>
            <p className="font-display text-3xl text-on-surface mb-1">{card.v}</p>
            <p className="font-body text-xs text-on-surface-variant">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        {/* Orders by status */}
        <div className="bg-surface-container-lowest p-6">
          <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold mb-5">Orders by Status</h2>
          {Object.entries(stats?.ordersByStatus||{}).length === 0 ? (
            <p className="font-body text-sm text-on-surface-variant">No orders yet.</p>
          ) : Object.entries(stats.ordersByStatus).map(([status,count]) => (
            <div key={status} className="flex items-center gap-3 mb-4">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor:STATUS_COLORS[status] }} />
              <span className="flex-1 font-body text-sm text-on-surface-variant">{status}</span>
              <span className="font-label text-sm font-semibold text-on-surface">{count}</span>
              <div className="w-20 h-1 bg-surface-container-high rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{
                  backgroundColor:STATUS_COLORS[status],
                  width:`${Math.max(4,(count/(stats?.totalOrders||1))*100)}%`
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* Low stock */}
        <div className="bg-surface-container-lowest p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold">Low Stock Alerts</h2>
            <Link to="/admin/products" className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1">
              View all <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
            </Link>
          </div>
          {!stats?.lowStockProducts?.length ? (
            <div className="text-center py-6">
              <span className="material-symbols-outlined text-outline-variant block mb-2" style={{fontSize:'32px'}}>inventory_2</span>
              <p className="font-body text-sm text-on-surface-variant">All products well stocked ✓</p>
            </div>
          ) : stats.lowStockProducts.map(p => (
            <div key={p._id} className="flex items-center gap-3 mb-3 pb-3 border-b border-outline-variant/10 last:border-0 last:mb-0 last:pb-0">
              <div className="w-10 h-10 bg-surface-container-low overflow-hidden shrink-0">
                {p.images?.[0]?.url && <img src={p.images[0].url} alt="" className="w-full h-full object-cover p-0.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-label text-xs font-medium text-on-surface truncate">{p.name}</p>
                <p className="font-body text-[11px] text-on-surface-variant">{p.category}</p>
              </div>
              <span className={`font-label text-[10px] uppercase tracking-wider px-2 py-1 ${p.stock===0?'bg-error-container text-error':'bg-tertiary-container/30 text-tertiary'}`}>
                {p.stock===0?'Out of Stock':`${p.stock} left`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-surface-container-lowest p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-label text-xs uppercase tracking-wider text-on-surface font-semibold">Recent Orders</h2>
          <Link to="/admin/orders" className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1">
            View all <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full font-body text-sm">
            <thead>
              <tr className="border-b border-outline-variant/15">
                {['Order ID','Customer','Date','Total','Status'].map(h => (
                  <th key={h} className="text-left pb-3 font-label text-[10px] uppercase tracking-[0.12em] text-on-surface-variant pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!stats?.recentOrders?.length ? (
                <tr><td colSpan={5} className="text-center py-8 text-on-surface-variant">No orders yet</td></tr>
              ) : stats.recentOrders.map(o => (
                <tr key={o._id} className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors">
                  <td className="py-3 pr-4"><Link to={`/admin/orders/${o._id}`} className="font-label text-xs text-primary hover:opacity-70">{o.orderId}</Link></td>
                  <td className="py-3 pr-4 text-on-surface-variant text-xs">{o.customer?.name}</td>
                  <td className="py-3 pr-4 text-on-surface-variant text-xs whitespace-nowrap">
                    {new Date(o.createdAt).toLocaleDateString('en-NG',{day:'numeric',month:'short'})}
                  </td>
                  <td className="py-3 pr-4 font-label text-xs font-semibold text-primary">{fmt(o.total)}</td>
                  <td className="py-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
