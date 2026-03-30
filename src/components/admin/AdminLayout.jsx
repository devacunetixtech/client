import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAdminStore } from '../../store/index.js';

const NAV = [
  { to:'/admin/dashboard', icon:'dashboard',      label:'Dashboard' },
  { to:'/admin/orders',    icon:'shopping_bag',   label:'Orders' },
  { to:'/admin/products',  icon:'inventory_2',    label:'Products' },
  { to:'/admin/customers', icon:'group',          label:'Customers' },
  { to:'/admin/settings',  icon:'settings',       label:'Settings' },
];

function Sidebar({ onClose }) {
  const { admin, logout } = useAdminStore();
  const navigate = useNavigate();
  return (
    <aside className="w-[220px] bg-primary h-screen flex flex-col shrink-0">
      <div className="px-6 py-8 border-b border-on-primary/10">
        <p className="font-serif text-xl text-on-primary tracking-[0.12em]">ARBOR & CO.</p>
        <p className="font-label text-[9px] tracking-[0.35em] uppercase text-on-primary/40 mt-0.5">Admin Panel</p>
      </div>
      <nav className="flex-1 px-3 py-5 space-y-0.5">
        {NAV.map(item => (
          <NavLink key={item.to} to={item.to} onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 font-label text-xs uppercase tracking-wider transition-all duration-200 ${
                isActive ? 'bg-on-primary/15 text-on-primary font-semibold' : 'text-on-primary/50 hover:text-on-primary hover:bg-on-primary/8'
              }`
            }>
            <span className="material-symbols-outlined text-[17px]">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-on-primary/10 p-4">
        <div className="px-2 mb-3">
          <p className="font-label text-xs text-on-primary font-semibold truncate">{admin?.name}</p>
          <p className="font-body text-[11px] text-on-primary/40 truncate">{admin?.email}</p>
        </div>
        <button onClick={() => { logout(); navigate('/admin/login'); }}
          className="flex items-center gap-2 w-full px-3 py-2.5 font-label text-[10px] uppercase tracking-wider text-on-primary/40 hover:text-error hover:bg-error/10 transition-all">
          <span className="material-symbols-outlined text-[15px]">logout</span>Sign Out
        </button>
      </div>
    </aside>
  );
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin } = useAdminStore();
  return (
    <div className="flex h-screen overflow-hidden bg-surface-container-low">
      <div className="hidden lg:flex"><Sidebar /></div>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-on-surface/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10"><Sidebar onClose={() => setSidebarOpen(false)} /></div>
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="bg-surface-container-lowest border-b border-outline-variant/15 h-16 flex items-center justify-between px-6 shrink-0">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <span className="material-symbols-outlined text-on-surface">menu</span>
          </button>
          <div className="ml-auto flex items-center gap-4">
            <a href="/" target="_blank" className="hidden sm:flex items-center gap-1.5 font-label text-[10px] uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>View Store
            </a>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-primary flex items-center justify-center text-on-primary font-label text-xs font-bold">
                {admin?.name?.[0]?.toUpperCase()}
              </div>
              <span className="hidden sm:block font-label text-xs text-on-surface-variant">{admin?.name}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
