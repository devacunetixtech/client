import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── Helpers ───────────────────────────────
export const fmt = (n) => `₦${Number(n).toLocaleString('en-NG')}`;

// ── Cart Store (persisted) ─────────────────
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, qty = 1) => {
        const items = get().items;
        const exists = items.find((i) => i._id === product._id);
        if (exists) {
          set({
            items: items.map((i) =>
              i._id === product._id ? { ...i, quantity: i.quantity + qty } : i
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity: qty }] });
        }
      },

      removeItem: (id) => set({ items: get().items.filter((i) => i._id !== id) }),

      updateQty: (id, qty) => {
        if (qty <= 0) {
          set({ items: get().items.filter((i) => i._id !== id) });
          return;
        }
        set({ items: get().items.map((i) => (i._id === id ? { ...i, quantity: qty } : i)) });
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'arbor-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);

// ── Wishlist Store (persisted) ─────────────
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const ids = get().ids;
        set({ ids: ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id] });
      },
      has: (id) => get().ids.includes(id),
    }),
    { name: 'arbor-wishlist' }
  )
);

// ── Admin Auth Store (persisted) ──────────
export const useAdminStore = create(
  persist(
    (set, get) => ({
      admin: null,
      token: null,

      login: (admin, token) => {
        set({ admin, token });
      },

      logout: () => {
        set({ admin: null, token: null });
        localStorage.removeItem('arbor_admin_token');
      },

      get isAuthenticated() {
        return !!get().token;
      },
    }),
    {
      name: 'arbor-admin',
      onRehydrateStorage: () => (state) => {
        // sync token to localStorage for axios interceptor
        if (state?.token) localStorage.setItem('arbor_admin_token', state.token);
      },
    }
  )
);
