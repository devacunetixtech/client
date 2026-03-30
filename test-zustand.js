const { createStore } = require('zustand/vanilla');

const store = createStore((set, get) => ({
  items: [1, 2],
  get subtotal() {
    return get().items.length;
  },
  addItem: () => set({ items: [...get().items, 3] })
}));

console.log('init subtotal:', store.getState().subtotal);
store.getState().addItem();
console.log('new subtotal:', store.getState().subtotal);
