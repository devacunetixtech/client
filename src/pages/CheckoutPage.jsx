import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore, fmt } from '../store/index.js';
import api, { ordersAPI, paymentAPI, deliveryAPI } from '../services/api.js';
import toast from 'react-hot-toast';

const INIT = { name:'',email:'',phone:'',street:'',city:'',state:'',postalCode:'' };
const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT – Abuja','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers – Port Harcourt','Sokoto','Taraba','Yobe','Zamfara'];
const stateToLoc = s => {
  if (!s) return '';
  if (s.includes('Lagos')) return 'Lagos';
  if (s.includes('Abuja')||s.includes('FCT')) return 'Abuja';
  if (s.includes('Ogun')) return 'Ogun';
  if (s.includes('Oyo')||s.includes('Ibadan')) return 'Ibadan';
  if (s.includes('Rivers')||s.includes('Port')) return 'Port Harcourt';
  if (s.includes('Kano')) return 'Kano';
  if (s.includes('Enugu')) return 'Enugu';
  if (s.includes('Kaduna')) return 'Kaduna';
  if (s.includes('Edo')||s.includes('Benin')) return 'Benin';
  if (s.includes('Delta')||s.includes('Warri')) return 'Warri';
  return 'Others';
};

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const subtotal = useCartStore(s => s.items.reduce((sum, i) => sum + (i.discountPrice || i.price) * i.quantity, 0));
const navigate = useNavigate();
  const [form, setForm] = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [fees, setFees] = useState({});
  const [freeThreshold, setFreeThreshold] = useState(200000);
  const [deliveryLoc, setDeliveryLoc] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const sf = (k,v) => setForm(f => ({...f,[k]:v}));

  useEffect(() => {
    deliveryAPI.getFees().then(r => { setFees(r.data.fees); setFreeThreshold(r.data.freeThreshold); }).catch(() => {});
  }, []);

  useEffect(() => {
    const loc = stateToLoc(form.state);
    setDeliveryLoc(loc);
    if (!loc) { setDeliveryFee(0); return; }
    if (subtotal >= freeThreshold) { setDeliveryFee(0); return; }
    setDeliveryFee(fees[loc] ?? fees['Others'] ?? 10000);
  }, [form.state, fees, subtotal, freeThreshold]);

  const total = subtotal + deliveryFee;

  const handlePayment = async e => {
    e.preventDefault();
    if (!items.length) { toast.error('Cart is empty'); return; }
    if (!deliveryLoc) { toast.error('Please select your state'); return; }
    setLoading(true);
    try {
      const init = await paymentAPI.initialize({ email:form.email, amount:total, orderId:`PENDING-${Date.now()}` });
      if (!init.data.status) throw new Error('Payment initialization failed');
      const { reference, authorization_url } = init.data.data;
      
      const pendingData = {
        customer:{name:form.name,email:form.email,phone:form.phone},
        shippingAddress:{street:form.street,city:form.city,state:form.state,postalCode:form.postalCode},
        items:items.map(i=>({productId:i._id,quantity:i.quantity})),
        deliveryLocation:deliveryLoc, paymentReference:reference
      };
      
      await ordersAPI.createPending(pendingData);
      
      if (window.PaystackPop) {
        window.PaystackPop.setup({
          key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
          email:form.email, amount:total*100, ref:reference, currency:'NGN',
          callback: async resp => { await placeOrder(resp.reference); },
          onClose: () => { toast.error('Payment cancelled'); setLoading(false); }
        }).openIframe();
      } else {
        window.location.href = authorization_url;
      }
    } catch(err) { toast.error(err.message||'Payment failed'); setLoading(false); }
  };

  const placeOrder = async reference => {
    try {
      const verify = await paymentAPI.verify(reference);
      if (verify.data.data?.status !== 'success') throw new Error('Payment not verified');
      
      const res = await api.get(`/orders/recover/${reference}`);
      clearCart();
      navigate('/order-confirmation', { state:{ order:res.data } });
    } catch(err) { toast.error(err.message||'Order failed to verify'); setLoading(false); }
  };

  if (!items.length) return (
    <div className="text-center py-32 bg-surface">
      <p className="font-display text-3xl mb-6">Nothing to check out</p>
      <Link to="/shop" className="btn-primary">Browse Collection</Link>
    </div>
  );

  const F = ({label,children}) => (
    <div>
      <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="bg-surface min-h-screen">
      <script src="https://js.paystack.co/v1/inline.js" async />
      <div className="max-w-screen-xl mx-auto px-8 lg:px-12 py-14">
        <div className="mb-10">
          <span className="eyebrow block mb-2">Secure Checkout</span>
          <h1 className="font-display text-4xl lg:text-5xl">Complete Your Order</h1>
        </div>
        <form onSubmit={handlePayment}>
          <div className="grid lg:grid-cols-[1fr_380px] gap-14">
            {/* Form */}
            <div className="space-y-12">
              <section>
                <h2 className="font-label text-[10px] uppercase tracking-[0.25em] text-on-surface-variant font-semibold mb-7 pb-3 border-b border-outline-variant/15">Contact Information</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  <F label="Full Name *"><input required value={form.name} onChange={e=>sf('name',e.target.value)} placeholder="Chidi Okafor" className="input-field" /></F>
                  <F label="Phone Number *"><input required value={form.phone} onChange={e=>sf('phone',e.target.value)} placeholder="+234 800 000 0000" className="input-field" /></F>
                  <div className="sm:col-span-2">
                    <F label="Email Address *"><input type="email" required value={form.email} onChange={e=>sf('email',e.target.value)} placeholder="chidimail@example.com" className="input-field" /></F>
                  </div>
                </div>
              </section>
              <section>
                <h2 className="font-label text-[10px] uppercase tracking-[0.25em] text-on-surface-variant font-semibold mb-7 pb-3 border-b border-outline-variant/15">Delivery Address</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="sm:col-span-2"><F label="Street Address *"><input required value={form.street} onChange={e=>sf('street',e.target.value)} placeholder="12 Bourdillon Road, Ikoyi" className="input-field" /></F></div>
                  <F label="City *"><input required value={form.city} onChange={e=>sf('city',e.target.value)} placeholder="Lagos" className="input-field" /></F>
                  <F label="State *">
                    <select required value={form.state} onChange={e=>sf('state',e.target.value)} className="input-field cursor-pointer">
                      <option value="">Select state</option>
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </F>
                  <F label="Postal Code"><input value={form.postalCode} onChange={e=>sf('postalCode',e.target.value)} placeholder="100001" className="input-field" /></F>
                </div>
                {deliveryLoc && (
                  <div className={`mt-6 px-5 py-3.5 font-label text-xs uppercase tracking-wider ${deliveryFee===0?'bg-primary-container/20 text-primary':'bg-surface-container-low text-on-surface-variant'}`}>
                    {deliveryFee===0 ? `✓ Free delivery to ${deliveryLoc}` : `Delivery to ${deliveryLoc}: ${fmt(deliveryFee)} · 2–7 working days`}
                  </div>
                )}
              </section>
              <div className="bg-surface-container-low px-5 py-4">
                <p className="font-body text-xs text-on-surface-variant">🔒 No account required. Payment secured by <strong>Paystack</strong>.</p>
              </div>
            </div>

            {/* Summary */}
            <div className="lg:sticky lg:top-[88px] self-start">
              <div className="bg-surface-container-low p-8">
                <h2 className="font-display text-2xl mb-7">Order Summary</h2>
                <div className="max-h-60 overflow-y-auto mb-6 space-y-4">
                  {items.map(item => {
                    const p = item.discountPrice||item.price;
                    return (
                      <div key={item._id} className="flex gap-3 items-center">
                        <div className="w-12 h-12 bg-surface-container overflow-hidden shrink-0">
                          {item.images?.[0]?.url && <img src={item.images[0].url} alt="" className="w-full h-full object-cover p-1" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-label text-xs text-on-surface truncate">{item.name}</p>
                          <p className="font-body text-xs text-on-surface-variant">× {item.quantity}</p>
                        </div>
                        <span className="font-body text-xs text-primary shrink-0">{fmt(p*item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-outline-variant/15 pt-5 space-y-3 mb-5">
                  <div className="flex justify-between"><span className="font-label text-xs text-on-surface-variant">Subtotal</span><span className="font-body text-sm">{fmt(subtotal)}</span></div>
                  <div className="flex justify-between">
                    <span className="font-label text-xs text-on-surface-variant">Delivery</span>
                    <span className={`font-body text-sm ${deliveryFee===0&&deliveryLoc?'text-primary font-medium':''}`}>{deliveryLoc?(deliveryFee===0?'FREE':fmt(deliveryFee)):'Select state above'}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center border-t-2 border-on-surface pt-5 mb-8">
                  <span className="font-label text-xs uppercase tracking-wider font-semibold">Total</span>
                  <span className="font-body text-xl tracking-widest uppercase text-primary">{fmt(total)}</span>
                </div>
                <button type="submit" disabled={loading||!deliveryLoc} className="btn-primary w-full disabled:opacity-50">
                  {loading ? 'Processing…' : `Pay ${fmt(total)}`}
                </button>
                <p className="text-center font-label text-[9px] text-on-surface-variant/40 mt-3 uppercase tracking-wider">256-bit SSL · Paystack Secured</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
