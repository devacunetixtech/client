import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api.js';
import { useAdminStore } from '../../store/index.js';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAdminStore();
  const [form, setForm] = useState({ email:'', password:'' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await adminAPI.login(form);
      login(data.admin, data.token);
      localStorage.setItem('arbor_admin_token', data.token);
      navigate('/admin/dashboard');
    } catch(err) {
      toast.error(err.message || 'Invalid credentials', { style: { fontFamily: 'Manrope, sans-serif' } });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-primary">
      {/* Left form panel */}
      <div className="w-full lg:w-[480px] flex flex-col justify-center px-12 py-16 shrink-0">
        <div className="mb-14">
          <p className="font-serif text-[28px] text-on-primary tracking-[0.12em] mb-0.5">ARBOR & CO.</p>
          <p className="font-label text-[9px] tracking-[0.4em] uppercase text-on-primary/40">Admin Dashboard</p>
        </div>
        <h1 className="font-serif text-4xl text-on-primary italic mb-2">Welcome Back</h1>
        <p className="font-body text-sm text-on-primary/50 mb-12">Sign in to manage your store.</p>

        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-primary/50 block mb-3">Email Address</label>
            <input type="email" required value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))}
              placeholder="admin@arborandco.com"
              className="w-full bg-on-primary/8 border-b border-on-primary/20 px-0 py-3 font-body text-sm text-on-primary placeholder:text-on-primary/25 focus:outline-none focus:border-on-primary/50 transition-colors" />
          </div>
          <div>
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-on-primary/50 block mb-3">Password</label>
            <div className="relative">
              <input type={showPw?'text':'password'} required value={form.password} onChange={e => setForm(f=>({...f,password:e.target.value}))}
                placeholder="••••••••"
                className="w-full bg-on-primary/8 border-b border-on-primary/20 px-0 py-3 pr-10 font-body text-sm text-on-primary placeholder:text-on-primary/25 focus:outline-none focus:border-on-primary/50 transition-colors" />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-on-primary/30 hover:text-on-primary/60">
                <span className="material-symbols-outlined text-[18px]">{showPw?'visibility_off':'visibility'}</span>
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-warm-gold text-on-surface py-4 font-label text-xs uppercase tracking-[0.25em] font-bold hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 mt-4">
            {loading ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-10 border-l-2 border-warm-gold/40 pl-4">
          <p className="font-body text-xs text-on-primary/40">Default credentials (after seeding):</p>
          <p className="font-label text-xs text-on-primary/70 mt-1">
            <strong className="text-on-primary">admin@arborandco.com</strong> / <strong className="text-on-primary">Admin@1234</strong>
          </p>
          <p className="font-body text-[10px] text-on-primary/30 mt-1">Run <code className="text-warm-gold">POST /api/admin/seed</code> first</p>
        </div>
      </div>

      {/* Right image panel */}
      <div className="hidden lg:block flex-1 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&q=80"
          alt="Furniture" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/30 to-transparent" />
        <div className="absolute bottom-16 right-16 text-right">
          <p className="font-serif text-[22px] italic text-on-primary/70">"Quality is remembered</p>
          <p className="font-serif text-[22px] italic text-on-primary/70">long after price is forgotten."</p>
        </div>
      </div>
    </div>
  );
}
