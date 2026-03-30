import { Link } from 'react-router-dom';
import { useState } from 'react';

export function Footer() {
  const [email, setEmail] = useState('');
  return (
    <footer className="bg-surface-container-low pt-24 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 px-8 lg:px-12 max-w-screen-2xl mx-auto mb-16">
        <div className="md:col-span-1">
          <span className="font-headline text-4xl mb-6 block text-primary">ARBOR & CO.</span>
          <p className="text-on-surface-variant font-body text-sm leading-loose">
            Creating legacy pieces that bridge traditional Nigerian heritage and modern luxury. Crafted with soul in Lagos.
          </p>
          <div className="flex gap-4 mt-8">
            {['instagram','facebook_outlined'].map(icon => (
              <button key={icon} className="material-symbols-outlined text-on-surface-variant/50 hover:text-primary transition-colors duration-300 text-[20px]">
                {icon}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h5 className="font-label text-xs tracking-[0.2em] uppercase font-bold text-primary mb-3">Discover</h5>
          {[['The Collection','/shop'],['New Arrivals','/shop?featured=true'],['Bestsellers','/shop?bestseller=true'],['Bespoke Inquiries','/contact']].map(([l,to]) => (
            <Link key={to} to={to}
              className="font-body text-sm text-on-surface-variant hover:underline decoration-warm-gold underline-offset-4 transition-all">
              {l}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h5 className="font-label text-xs tracking-[0.2em] uppercase font-bold text-primary mb-3">Support</h5>
          {[['Our Story','/about'],['Contact Us','/contact'],['Track Order','/track-order'],['Delivery & Returns','#']].map(([l,to]) => (
            <Link key={l} to={to}
              className="font-body text-sm text-on-surface-variant hover:underline decoration-warm-gold underline-offset-4 transition-all">
              {l}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <h5 className="font-label text-xs tracking-[0.2em] uppercase font-bold text-primary mb-3">Join The List</h5>
          <p className="text-on-surface-variant text-sm">Receive invitations to private viewings and early access to new arrivals.</p>
          <form onSubmit={e => { e.preventDefault(); setEmail(''); }}
            className="border-b border-primary/20 flex items-center py-2 mt-2">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="E-MAIL ADDRESS" required
              className="bg-transparent border-none w-full font-label text-xs tracking-widest focus:outline-none focus:ring-0 p-0 text-on-surface placeholder:text-on-surface-variant/40" />
            <button type="submit" className="material-symbols-outlined text-primary text-[20px]">arrow_forward</button>
          </form>
        </div>
      </div>

      <div className="mt-8 px-8 lg:px-12 max-w-screen-2xl mx-auto border-t border-outline-variant/15 pt-8 flex flex-wrap justify-between items-center gap-4">
        <p className="font-body text-xs tracking-widest uppercase text-on-surface-variant/40">
          © {new Date().getFullYear()} Arbor & Co. Crafted in Nigeria.
        </p>
        <p className="font-body text-xs text-on-surface-variant/40">Payments secured by Paystack</p>
      </div>
    </footer>
  );
}

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const phone = '2348001234567';
  const msg = encodeURIComponent("Hi! I'm interested in your furniture collection.");
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="bg-surface-container-lowest w-72 shadow-2xl overflow-hidden animate-[fadeUp_0.2s_ease]">
          <div className="bg-[#25D366] px-5 py-4 flex justify-between items-start">
            <div>
              <p className="text-white font-label font-semibold text-sm">Arbor & Co.</p>
              <p className="text-white/75 text-xs mt-0.5">Typically replies in minutes</p>
            </div>
            <button onClick={() => setOpen(false)}
              className="material-symbols-outlined text-white/70 hover:text-white text-[18px]">close</button>
          </div>
          <div className="p-5">
            <div className="bg-surface-container-low p-4 mb-4">
              <p className="text-sm font-body text-on-surface leading-relaxed">
                👋 Hello! Ask about any product, custom orders, or delivery. We're happy to help.
              </p>
            </div>
            <a href={`https://wa.me/${phone}?text=${msg}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 text-xs font-label uppercase tracking-widest font-semibold hover:bg-[#1da851] transition-colors w-full">
              <span className="material-symbols-outlined text-[16px]">chat</span>
              Start WhatsApp Chat
            </a>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(!open)}
        className="w-14 h-14 bg-[#25D366] flex items-center justify-center shadow-lg hover:bg-[#1da851] hover:scale-105 active:scale-95 transition-all duration-300 rounded-full">
        <span className="material-symbols-outlined text-white text-[24px]">{open ? 'close' : 'chat'}</span>
      </button>
    </div>
  );
}
