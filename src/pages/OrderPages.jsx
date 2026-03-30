import { useLocation, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { fmt, useCartStore } from '../store/index.js';
import { StatusBadge } from '../components/ui/index.jsx';
import api, { ordersAPI, paymentAPI } from '../services/api.js';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

// ── ORDER CONFIRMATION ────────────────────
export function OrderConfirmationPage() {
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const clearCart = useCartStore(s => s.clearCart);
  
  const [order, setOrder] = useState(state?.order || null);
  const [loading, setLoading] = useState(!state?.order && (searchParams.get('reference') || searchParams.get('trxref')));

  useEffect(() => {
    if (order) return;
    
    const reference = searchParams.get('reference') || searchParams.get('trxref');
    if (!reference) return;

    const verifyAndCreateOrder = async () => {
      try {
        setLoading(true);
        const verify = await paymentAPI.verify(reference);
        if (verify.data.data?.status !== 'success') throw new Error('Payment not verified');
        
        const pendingStr = sessionStorage.getItem('pendingOrder');
        if (!pendingStr) throw new Error('No pending order details found. Check your profile or contact support.');
        
        const pending = JSON.parse(pendingStr);
        const res = await ordersAPI.create({...pending, paymentReference: reference});
        
        clearCart();
        sessionStorage.removeItem('pendingOrder');
        
        setOrder(res.data.order);
        navigate('/order-confirmation', { replace: true, state: { order: res.data.order } });
      } catch (err) {
        toast.error(err.message || 'Order generation failed');
      } finally {
        setLoading(false);
      }
    };
    
    verifyAndCreateOrder();
  }, [order, searchParams, navigate, clearCart]);

  if (loading) return (
    <div className="text-center py-36 bg-surface">
      <div className="w-12 h-12 border-4 border-outline-variant/30 border-t-primary rounded-full animate-spin mx-auto mb-6"></div>
      <p className="font-display text-2xl mb-2">Verifying Payment</p>
      <p className="font-body text-sm text-on-surface-variant">Please wait while we confirm your order...</p>
    </div>
  );

  if (!order) return (
    <div className="text-center py-36 bg-surface">
      <p className="font-display text-3xl mb-6">No order found</p>
      <Link to="/shop" className="btn-primary">Back to Collection</Link>
    </div>
  );

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-2xl mx-auto px-8 py-16">
        {/* Success */}
        <div className="text-center mb-14">
          <div className="w-16 h-16 bg-primary-container/20 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-primary text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>
          <span className="eyebrow block mb-3 text-primary">Thank You</span>
          <h1 className="font-display text-4xl lg:text-5xl mb-4">Order Confirmed</h1>
          <p className="font-body text-sm text-on-surface-variant">
            A confirmation has been sent to <strong className="text-on-surface">{order.customer.email}</strong>
          </p>
        </div>

        {/* Order ID block */}
        <div className="bg-primary text-on-primary text-center py-10 px-8 mb-6">
          <span className="font-label text-[10px] uppercase tracking-[0.3em] text-on-primary/60 block mb-3">Your Order Reference</span>
          <p className="font-serif text-4xl tracking-[0.08em]">{order.orderId}</p>
          <p className="font-label text-[10px] uppercase tracking-wider text-on-primary/50 mt-2">Save this to track your delivery</p>
        </div>

        {/* Delivery details */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-surface-container-low p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-[16px]">location_on</span>
              <span className="eyebrow">Delivery To</span>
            </div>
            <p className="font-body text-sm text-on-surface leading-relaxed">
              {order.customer.name}<br />
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state}
            </p>
          </div>
          <div className="bg-surface-container-low p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-[16px]">local_shipping</span>
              <span className="eyebrow">Est. Delivery</span>
            </div>
            <p className="font-body text-sm text-on-surface">
              {order.estimatedDelivery
                ? new Date(order.estimatedDelivery).toLocaleDateString('en-NG', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
                : '5–7 working days'}
            </p>
            <p className="font-label text-[10px] text-on-surface-variant mt-1">To {order.deliveryLocation}</p>
          </div>
        </div>

        {/* Items */}
        <div className="border-t-2 border-on-surface mb-8">
          <div className="py-4 border-b border-outline-variant/15 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[16px]">inventory_2</span>
            <span className="eyebrow">{order.items.length} Item{order.items.length !== 1 ? 's' : ''} Ordered</span>
          </div>
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-4 py-5 border-b border-outline-variant/10">
              {item.image && <img src={item.image} alt={item.name} className="w-14 h-14 object-cover bg-surface-container-low p-1 shrink-0" />}
              <div className="flex-1">
                <p className="font-label text-sm font-medium text-on-surface">{item.name}</p>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">Qty: {item.quantity}</p>
              </div>
              <span className="font-body text-sm text-primary">{fmt(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="pt-5 space-y-2.5">
            <div className="flex justify-between font-body text-sm">
              <span className="text-on-surface-variant">Subtotal</span><span>{fmt(order.subtotal)}</span>
            </div>
            <div className="flex justify-between font-body text-sm">
              <span className="text-on-surface-variant">Delivery ({order.deliveryLocation})</span>
              <span className={order.deliveryFee === 0 ? 'text-primary font-medium' : ''}>{order.deliveryFee === 0 ? 'FREE' : fmt(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-body text-base font-semibold pt-3 border-t border-outline-variant/15">
              <span>Total Paid</span>
              <span className="text-primary tracking-widest uppercase">{fmt(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 justify-center">
          <Link to={`/track-order?orderId=${order.orderId}`} className="btn-primary">
            <span className="material-symbols-outlined text-[15px]">local_shipping</span>
            Track Your Order
          </Link>
          <Link to="/shop" className="btn-ghost text-on-surface-variant">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

// ── ORDER TRACKING ────────────────────────
const STEPS = [
  { key:'Pending',    icon:'schedule',       label:'Order Placed' },
  { key:'Processing', icon:'inventory_2',    label:'Processing' },
  { key:'Shipped',    icon:'local_shipping', label:'Shipped' },
  { key:'Delivered',  icon:'check_circle',   label:'Delivered' },
];

function OrderTracker({ order }) {
  const stepIdx = STEPS.findIndex(s => s.key === order.status);
  const cancelled = order.status === 'Cancelled';

  return (
    <div className="border-t border-outline-variant/15 mb-8">
      {/* Header */}
      <div className="bg-surface-container-low px-6 py-5 flex flex-wrap justify-between gap-4 items-start border-b border-outline-variant/10">
        <div>
          <span className="eyebrow block mb-1">Order Reference</span>
          <p className="font-serif text-2xl text-primary">{order.orderId}</p>
          <p className="font-body text-xs text-on-surface-variant mt-1">
            {new Date(order.createdAt).toLocaleDateString('en-NG', { day:'numeric', month:'long', year:'numeric' })}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Progress */}
      {!cancelled ? (
        <div className="px-6 py-10">
          <div className="relative flex justify-between">
            {/* Track line bg */}
            <div className="absolute top-5 left-[calc(12.5%)] right-[calc(12.5%)] h-0.5 bg-surface-container-high" />
            {/* Active fill */}
            <div className="absolute top-5 left-[calc(12.5%)] h-0.5 bg-primary transition-all duration-700"
              style={{ width: stepIdx < 0 ? '0%' : `${(stepIdx / (STEPS.length - 1)) * 75}%` }} />
            {STEPS.map((step, i) => {
              const done = i <= stepIdx;
              const active = i === stepIdx;
              return (
                <div key={step.key} className="flex flex-col items-center z-10 flex-1">
                  <div className={`w-10 h-10 flex items-center justify-center transition-all duration-500 ${
                    done ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'
                  } ${active ? 'ring-4 ring-primary/20' : ''}`}>
                    <span className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: done ? "'FILL' 1" : "'FILL' 0" }}>{step.icon}</span>
                  </div>
                  <p className={`font-label text-[10px] uppercase tracking-wider mt-2.5 text-center ${
                    done ? 'text-primary font-semibold' : 'text-on-surface-variant'
                  }`}>{step.label}</p>
                  {active && <p className="font-label text-[9px] text-on-surface-variant/60 mt-0.5">Current</p>}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="px-6 py-6 bg-error-container/20 mx-6 my-5 text-center">
          <p className="font-label text-xs uppercase tracking-wider text-error font-semibold">This order has been cancelled</p>
          <p className="font-body text-xs text-on-surface-variant mt-1">Contact us if you need assistance.</p>
        </div>
      )}

      {/* Summary */}
      <div className="px-6 pb-7 border-t border-outline-variant/10 pt-5">
        <div className="flex flex-wrap justify-between gap-6">
          <div>
            <span className="eyebrow block mb-2">Delivery To</span>
            <p className="font-body text-sm text-on-surface">{order.shippingAddress.street}</p>
            <p className="font-body text-sm text-on-surface-variant">{order.shippingAddress.city}, {order.shippingAddress.state}</p>
          </div>
          <div>
            <span className="eyebrow block mb-2">{order.items.length} Item{order.items.length !== 1 ? 's' : ''}</span>
            {order.items.map((item, i) => (
              <p key={i} className="font-body text-xs text-on-surface-variant">{item.name} × {item.quantity}</p>
            ))}
          </div>
          <div className="text-right">
            <span className="eyebrow block mb-2">Total</span>
            <p className="font-body text-lg text-primary tracking-widest uppercase">{fmt(order.total)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('orderId') || '');
  const [type, setType] = useState(searchParams.get('orderId') ? 'orderId' : 'email');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [reference, setReference] = useState('');

  useEffect(() => {
    if (searchParams.get('orderId')) handleSearch(null, searchParams.get('orderId'));
  }, []);

  const handleSearch = async (e, preQ) => {
    e?.preventDefault();
    const q = preQ || query;
    if (!q.trim()) return;
    setLoading(true); setSearched(true);
    try {
      const p = type === 'orderId' ? { orderId: q.trim().toUpperCase() } : { email: q.trim() };
      const r = await ordersAPI.track(p);
      setOrders(r.data);
    } catch(err) {
      setOrders([]);
      toast.error(err.message || 'No orders found');
    }
    setLoading(false);
  };

  const handleRecoverByReference = async (e) => {
    e.preventDefault();
    if (!reference.trim()) return;
    try {
      const r = await api.get(`/orders/recover/${reference.trim()}`);
      setOrders([r.data]);
    } catch {
      toast.error('No order found. Contact support.');
    }
  };

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-2xl mx-auto px-8 py-16">
        <div className="text-center mb-14">
          <span className="eyebrow block mb-3 text-primary">Real-time Updates</span>
          <h1 className="font-display text-4xl lg:text-5xl mb-4">Track Your Order</h1>
          <p className="font-body text-sm text-on-surface-variant">Enter your order reference or email address.</p>
        </div>

        <div className="bg-surface-container-low p-6 mb-8">
          <h3 className="font-display text-xl mb-2">Payment went through but no order?</h3>
          <p className="font-body text-sm text-on-surface-variant mb-4">
            If you were charged but didn't receive a confirmation, enter your Paystack reference below.
          </p>
          <form onSubmit={handleRecoverByReference} className="flex gap-3">
            <input
              value={reference}
              onChange={e => setReference(e.target.value)}
              placeholder="e.g. ARB-1234567890-ABCDEF"
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary">Recover Order</button>
          </form>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="mb-12">
          <div className="flex flex-wrap gap-3 mb-5">
            {[['orderId','Order ID'],['email','Email Address']].map(([v,l]) => (
              <button key={v} type="button" onClick={() => setType(v)}
                className={`font-label text-[10px] uppercase tracking-widest px-5 py-2.5 transition-all duration-300 ${
                  type===v ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}>
                {l}
              </button>
            ))}
          </div>
          <div className="flex border-b-2 border-on-surface pb-0">
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder={type==='orderId' ? 'e.g. FUR-2026-000001' : 'your@email.com'}
              className="flex-1 bg-transparent font-serif italic text-lg text-on-surface placeholder:font-body placeholder:not-italic placeholder:text-sm placeholder:text-on-surface-variant/40 outline-none py-3 px-1" />
            <button type="submit" disabled={loading}
              className="font-label text-[10px] uppercase tracking-widest text-primary flex items-center gap-2 px-4 hover:opacity-70 transition-opacity disabled:opacity-40">
              {loading ? '...' : <><span className="material-symbols-outlined text-[18px]">search</span>Track</>}
            </button>
          </div>
        </form>

        {/* Results */}
        {loading && <div className="text-center py-12 text-on-surface-variant font-body text-sm">Searching orders…</div>}

        {!loading && searched && orders.length === 0 && (
          <div className="text-center py-16 bg-surface-container-low">
            <span className="material-symbols-outlined text-outline-variant mb-4 block" style={{fontSize:'40px'}}>inventory_2</span>
            <p className="font-display text-2xl mb-2">No Orders Found</p>
            <p className="font-body text-sm text-on-surface-variant">Check your reference or email and try again.</p>
          </div>
        )}

        {orders.map(order => <OrderTracker key={order._id} order={order} />)}
      </div>
    </div>
  );
}
