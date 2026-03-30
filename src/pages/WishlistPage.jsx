import { useState, useEffect } from 'react';
import { useWishlistStore } from '../store/index.js';
import { productsAPI } from '../services/api.js';
import { ProductCard, ProductCardSkeleton, EmptyState } from '../components/ui/index.jsx';

export default function WishlistPage() {
  const { ids } = useWishlistStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ids.length) { setLoading(false); return; }
    Promise.all(ids.map(id => productsAPI.getOne(id).then(r => r.data).catch(() => null)))
      .then(res => setProducts(res.filter(Boolean)))
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-surface-container-low py-16 px-8 lg:px-12 mb-0">
        <div className="max-w-screen-2xl mx-auto">
          <span className="eyebrow block mb-3">Saved Pieces</span>
          <h1 className="font-display text-4xl lg:text-6xl">Your Wishlist</h1>
        </div>
      </div>
      <div className="max-w-screen-2xl mx-auto px-8 lg:px-12 py-14">
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8"><br/>
            {[...Array(4)].map((_,i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <EmptyState icon="❤️" title="Your Wishlist is Empty"
            message="Save pieces you love by clicking the heart icon on any product."
            action={{ to:'/shop', label:'Browse Collection' }} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
