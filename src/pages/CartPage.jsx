import { Link } from 'react-router-dom';
import { useCartStore, fmt } from '../store/index.js';

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart } = useCartStore();
  const subtotal = items.reduce((sum, item) => sum + (item.discountPrice || item.price) * item.quantity, 0);
  if (items.length === 0) return (
    <div className="flex flex-col items-center justify-center py-36 px-4 bg-surface">
      <span className="material-symbols-outlined text-outline-variant mb-6" style={{fontSize:'56px'}}>shopping_bag</span>
      <h2 className="font-display text-4xl mb-3">Your Cart is Empty</h2>
      <p className="font-body text-sm text-on-surface-variant mb-10">Discover our curated collection of fine furniture.</p>
      <Link to="/shop" className="btn-primary">Explore Collection</Link>
    </div>
  );
  const FREE = 200000;
  const remaining = FREE - subtotal;

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-screen-xl mx-auto px-8 lg:px-12 py-14">
        <div className="mb-10">
          <span className="eyebrow block mb-2">Review</span>
          <h1 className="font-display text-4xl lg:text-5xl">Your Cart
            <span className="font-body text-xl text-on-surface-variant font-normal ml-4">({items.length} {items.length===1?'item':'items'})</span>
          </h1>
        </div>

        {remaining > 0 ? (
          <div className="bg-surface-container-low px-6 py-3.5 mb-8 font-label text-xs uppercase tracking-wider text-on-surface-variant">
            Add <strong className="text-primary">{fmt(remaining)}</strong> more for free delivery
          </div>
        ) : (
          <div className="bg-primary-container/20 px-6 py-3.5 mb-8 font-label text-xs uppercase tracking-wider text-primary">
            ✓ You qualify for free delivery!
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_360px] gap-14">
          {/* Items */}
          <div className="border-t-2 border-on-surface">
            {items.map(item => {
              const p = item.discountPrice || item.price;
              return (
                <div key={item._id} className="grid grid-cols-[88px_1fr_auto] gap-5 py-8 border-b border-outline-variant/15">
                  <Link to={`/shop/${item.slug||item._id}`}>
                    <div className="w-[88px] h-[88px] bg-surface-container-low overflow-hidden">
                      {item.images?.[0]?.url
                        ? <img src={item.images[0].url} alt={item.name} className="w-full h-full object-cover p-2" />
                        : <div className="w-full h-full flex items-center justify-center text-2xl">🪑</div>}
                    </div>
                  </Link>
                  <div>
                    <span className="eyebrow block mb-1">{item.category}</span>
                    <Link to={`/shop/${item.slug||item._id}`}>
                      <h3 className="font-display text-lg text-on-surface hover:text-primary transition-colors mb-1">{item.name}</h3>
                    </Link>
                    {item.material && <p className="font-body text-xs text-on-surface-variant mb-4">{item.material}</p>}
                    <div className="flex items-center gap-5">
                      <div className="flex items-center border-b border-outline-variant/40">
                        <button onClick={() => updateQty(item._id, item.quantity-1)}
                          className="w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                          <span className="material-symbols-outlined text-[15px]">remove</span>
                        </button>
                        <span className="w-9 text-center font-label text-sm">{item.quantity}</span>
                        <button onClick={() => updateQty(item._id, item.quantity+1)}
                          className="w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                          <span className="material-symbols-outlined text-[15px]">add</span>
                        </button>
                      </div>
                      <button onClick={() => removeItem(item._id)}
                        className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant/60 hover:text-error transition-colors flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">close</span>Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-body text-sm tracking-widest uppercase text-primary">{fmt(p*item.quantity)}</p>
                    {item.quantity>1 && <p className="font-body text-xs text-on-surface-variant/50 mt-1">{fmt(p)} each</p>}
                  </div>
                </div>
              );
            })}
            <div className="flex justify-between items-center pt-6">
              <Link to="/shop" className="btn-ghost text-on-surface-variant">← Continue Shopping</Link>
              <button onClick={clearCart} className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant/50 hover:text-error transition-colors">Clear Cart</button>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-[88px] self-start">
            <div className="bg-surface-container-low p-8">
              <h2 className="font-display text-2xl mb-7">Order Summary</h2>
              <div className="space-y-3 pb-6 mb-6 border-b border-outline-variant/15">
                {items.map(item => (
                  <div key={item._id} className="flex justify-between">
                    <span className="font-body text-xs text-on-surface-variant">{item.name} × {item.quantity}</span>
                    <span className="font-body text-xs text-on-surface">{fmt((item.discountPrice||item.price)*item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mb-3">
                <span className="font-label text-xs text-on-surface-variant">Subtotal</span>
                <span className="font-body text-sm">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between mb-7">
                <span className="font-label text-xs text-on-surface-variant">Delivery</span>
                <span className={`font-body text-sm ${remaining<=0?'text-primary font-medium':''}`}>
                  {remaining<=0 ? 'FREE' : 'Calculated at checkout'}
                </span>
              </div>
              <div className="flex justify-between items-center border-t-2 border-on-surface pt-5 mb-8">
                <span className="font-label text-xs uppercase tracking-wider font-semibold">Estimated Total</span>
                <span className="font-body text-xl tracking-widest uppercase text-primary">{fmt(subtotal)}</span>
              </div>
              <Link to="/checkout" className="btn-primary w-full">
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                Proceed to Checkout
              </Link>
              <p className="text-center font-label text-[10px] text-on-surface-variant/50 mt-4 uppercase tracking-wider">🔒 Secured by Paystack</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
