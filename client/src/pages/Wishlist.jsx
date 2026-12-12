import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart, Trash2 } from 'lucide-react';
import { useWishlistStore } from '../stores/wishlistStore';
import { useCartStore } from '../stores/cartStore';
import { useUIStore } from '../stores/uiStore';
import { formatINR } from '../services/products';

export default function Wishlist() {
  const { items, removeItem } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);
  const { openCart, addToast } = useUIStore();

  return (
    <>
      <Helmet>
        <title>Wishlist | Kalakruti</title>
      </Helmet>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <h1 className="font-luxury text-4xl md:text-5xl mb-8">Your Wishlist</h1>

        {items.length === 0 ? (
          <div className="py-20 text-center space-y-4 border border-[#EDE3D5] bg-[#FFFBF4]">
            <Heart className="w-10 h-10 text-[#C5A46D] mx-auto stroke-[1.25]" />
            <h2 className="font-luxury text-3xl">Save a Little Something for Later</h2>
            <p className="text-sm text-[#241A17]/70 max-w-md mx-auto">
              Tap the heart icon on any piece to save your favourite kurtis, half sarees, and Indo-Western styles here.
            </p>
            <Link
              to="/collections"
              className="inline-block px-7 py-3.5 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((product) => (
              <div key={product.id} className="border border-[#EDE3D5] p-3 flex flex-col">
                <Link to={`/products/${product.slug}`} className="aspect-[3/4] bg-[#EDE3D5] overflow-hidden mb-3">
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <h3 className="font-luxury text-lg">{product.name}</h3>
                <p className="font-ui text-sm mt-1 mb-3">{formatINR(product.price)}</p>
                <div className="mt-auto flex gap-2">
                  <button
                    onClick={() => {
                      addItem(product);
                      removeItem(product.id);
                      addToast(`${product.name} moved to bag`);
                      openCart();
                    }}
                    className="flex-1 py-2.5 bg-[#641C34] text-[#FFFBF4] font-ui text-[10px] uppercase tracking-[0.14em]"
                  >
                    Move to Bag
                  </button>
                  <button
                    onClick={() => removeItem(product.id)}
                    aria-label="Remove"
                    className="p-2.5 border border-[#EDE3D5] hover:text-[#641C34]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
