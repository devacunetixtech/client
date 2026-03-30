import { Link } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { siteAPI } from '../services/api.js';

// ── ABOUT PAGE ────────────────────────────
export function AboutPage() {
  const values = [
    { t:'Responsibly Sourced', d:'All timber from certified sustainable forests. We give back more than we take from the land.' },
    { t:'Handcrafted', d:'Every joint, curve, and finish shaped by human hands. Our craftsmen carry decades of combined experience.' },
    { t:'Built to Last', d:'Designed to outlast trends and outlive generations. Stress-tested and finished to endure decades of real use.' },
    { t:'Local Pride', d:'From workshop to delivery, everything happens in Nigeria. We invest in Nigerian talent and communities.' },
  ];

  return (
    <div className="bg-surface">
      {/* Hero */}
      <section className="relative h-[55vh] min-h-[380px] overflow-hidden">
        <img src="https://images.unsplash.com/photo-1581428982868-e410dd047a90?w=1600&q=80"
          alt="Workshop" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/30 to-transparent" />
        <div className="relative z-10 h-full flex flex-col items-start justify-end pb-16 px-8 lg:px-12">
          <div className="max-w-screen-2xl w-full mx-auto">
            <span className="eyebrow block text-on-primary/70 mb-3">Our Story</span>
            <h1 className="font-serif text-5xl lg:text-7xl text-white italic">Rooted in Craft</h1>
          </div>
        </div>
      </section>

      {/* Origin */}
      <section className="py-24 px-8 lg:px-12">
        <div className="max-w-screen-2xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="eyebrow block mb-4">The Beginning</span>
            <h2 className="font-display text-4xl lg:text-5xl mb-7 leading-snug">
              From a Lagos Workshop<br />to Nigerian Homes
            </h2>
            <p className="font-body text-sm text-on-surface-variant leading-loose mb-5">
              Arbor & Co. was founded in 2016 by Olumide Adeyemi, a furniture designer who grew up watching his father build chairs by hand in their compound in Ibadan. What started as a small workshop in Surulere has grown into Nigeria's most respected contemporary furniture brand.
            </p>
            <p className="font-body text-sm text-on-surface-variant leading-loose">
              Our name — <em className="font-serif text-base">Arbor</em>, Latin for tree — reflects our deep connection to natural materials and our belief that great furniture starts long before the workshop, in the forests we are stewards of.
            </p>
          </div>
          <div className="relative">
            <img src="https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=700&q=80"
              alt="Craftsman" className="w-full aspect-[4/5] object-cover" />
            <div className="absolute -bottom-5 -right-5 bg-primary px-8 py-5 hidden lg:block">
              <p className="font-serif text-3xl text-on-primary">8+</p>
              <span className="font-label text-[10px] uppercase tracking-widest text-on-primary/60">Years of Excellence</span>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-surface-container-low px-8 lg:px-12">
        <div className="max-w-screen-2xl mx-auto">
          <div className="text-center mb-16">
            <span className="eyebrow block mb-3">What We Stand For</span>
            <h2 className="font-display text-4xl">Our Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v, i) => (
              <div key={i} className="bg-surface-container-lowest p-8 border-b-2 border-primary">
                <h3 className="font-display text-xl text-primary mb-4">{v.t}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-loose">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workshop */}
      <section className="py-24 px-8 lg:px-12">
        <div className="max-w-screen-2xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=700&q=80"
            alt="Workshop" className="w-full aspect-[4/3] object-cover" />
          <div>
            <span className="eyebrow block mb-4">Our Atelier</span>
            <h2 className="font-display text-4xl mb-6">The Workshop</h2>
            <p className="font-body text-sm text-on-surface-variant leading-loose mb-10">
              Our 8,000 sq. ft. workshop in Gbagada, Lagos houses master craftsmen, modern CNC equipment, and a dedicated finishing room. Every piece passes through at least 12 quality checkpoints before leaving our doors.
            </p>
            <div className="grid grid-cols-2 gap-6">
              {[['2,400+','Pieces Crafted'],['42','Skilled Artisans'],['8','Years in Business'],['98%','Customer Satisfaction']].map(([n,l]) => (
                <div key={l} className="border-l-2 border-primary pl-5">
                  <p className="font-serif text-3xl text-primary">{n}</p>
                  <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-20 text-center px-6">
        <span className="font-label text-[10px] uppercase tracking-[0.3em] text-on-primary/60 block mb-5">Ready to Shop?</span>
        <h2 className="font-display text-4xl text-on-primary mb-10">Find Your Perfect Piece</h2>
        <Link to="/shop" className="bg-surface text-primary px-10 py-4 font-label text-xs uppercase tracking-widest hover:bg-surface-container-low transition-all duration-450 inline-block">
          Explore the Collection
        </Link>
      </section>
    </div>
  );
}

// ── CONTACT PAGE ──────────────────────────
export function ContactPage() {
  const [form, setForm] = useState({ name:'',email:'',subject:'',message:'' });
  const [sending, setSending] = useState(false);
  const sf = (k,v) => setForm(f => ({...f,[k]:v}));

  const handleSubmit = async e => {
    e.preventDefault();
    setSending(true);
    try {
      await siteAPI.submitContact(form);
      toast.success("Message sent! We'll respond within 24 hours.", { style: { fontFamily: 'Manrope, sans-serif' } });
      setForm({ name:'',email:'',subject:'',message:'' });
    } catch (err) {
      toast.error(err.message || "Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-surface">
      {/* Header */}
      <section className="bg-primary py-20 text-center px-4">
        <span className="font-label text-[10px] uppercase tracking-[0.3em] text-on-primary/50 block mb-4">Get in Touch</span>
        <h1 className="font-serif text-5xl lg:text-7xl text-white italic mb-4">We'd Love to Hear<br />from You</h1>
        <p className="font-body text-sm text-on-primary/70 max-w-md mx-auto">
          Ask about products, custom orders, delivery, or anything else. We respond within 24 hours.
        </p>
      </section>

      <div className="max-w-screen-2xl mx-auto px-8 lg:px-12 py-20">
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-20">
          {/* Info */}
          <div>
            <h2 className="font-display text-3xl mb-10">Visit Our Showroom</h2>
            <div className="space-y-7 mb-10">
              {[
                { icon:'location_on', t:'Address', lines:['14 Admiralty Way,','Lekki Phase 1, Lagos 106104'] },
                { icon:'call', t:'Phone', lines:['+234 800 123 4567','+234 901 234 5678'] },
                { icon:'mail', t:'Email', lines:['hello@arborandco.com','orders@arborandco.com'] },
                { icon:'schedule', t:'Hours', lines:['Mon–Sat: 9am – 6pm','Sunday: 11am – 4pm'] },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 bg-surface-container-low flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-[18px]">{item.icon}</span>
                  </div>
                  <div>
                    <span className="eyebrow block mb-1.5">{item.t}</span>
                    {item.lines.map((l,j) => <p key={j} className="font-body text-sm text-on-surface leading-relaxed">{l}</p>)}
                  </div>
                </div>
              ))}
            </div>

            <a href="https://wa.me/2349138329064" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 bg-[#25D366] text-white px-6 py-4 font-label text-xs uppercase tracking-widest hover:bg-[#1da851] transition-colors w-full justify-center mb-8">
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
              Chat on WhatsApp
            </a>

            {/* Map */}
            <div className="overflow-hidden">
              <span className="eyebrow block mb-3">Find Us</span>
              <iframe title="Arbor & Co. Showroom"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3964.721!2d3.4635!3d6.4281!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103bf53aec4dd92d%3A0x4c7dbb5e947e3e81!2sLekki%20Phase%201%2C%20Lagos!5e0!3m2!1sen!2sng!4v1234567890"
                width="100%" height="220" style={{ border:0, display:'block' }}
                allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <a href="https://maps.google.com/?q=Lekki+Phase+1+Lagos" target="_blank" rel="noopener noreferrer"
                className="block text-center py-3 font-label text-[10px] uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors bg-surface-container-low">
                Open in Google Maps →
              </a>
            </div>
          </div>

          {/* Form */}
          <div>
            <div className="bg-surface-container-low p-10 lg:p-14">
              <h2 className="font-display text-2xl mb-2">Send a Message</h2>
              <p className="font-body text-sm text-on-surface-variant mb-10">We respond to all enquiries within 24 hours.</p>
              <form onSubmit={handleSubmit} className="space-y-7">
                <div className="grid sm:grid-cols-2 gap-7">
                  <div>
                    <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">Full Name *</label>
                    <input required value={form.name} onChange={e=>sf('name',e.target.value)} placeholder="Emeka Obi"
                      className="w-full bg-transparent border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">Email *</label>
                    <input type="email" required value={form.email} onChange={e=>sf('email',e.target.value)} placeholder="emeka@example.com"
                      className="w-full bg-transparent border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">Subject *</label>
                  <select required value={form.subject} onChange={e=>sf('subject',e.target.value)}
                    className="w-full bg-transparent border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors cursor-pointer">
                    <option value="">Select a topic</option>
                    {['Product Enquiry','Custom Order','Delivery Information','Order Tracking','Return or Exchange','Partnership','Other'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface-variant block mb-2">Message *</label>
                  <textarea required rows={5} value={form.message} onChange={e=>sf('message',e.target.value)} placeholder="Tell us how we can help…"
                    className="w-full bg-transparent border-b border-outline-variant/40 py-3 font-body text-sm text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>
                <button type="submit" disabled={sending} className="btn-primary w-full">
                  {sending ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
