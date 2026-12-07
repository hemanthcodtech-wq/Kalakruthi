import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useCartStore } from '../../stores/cartStore';
import { useUIStore } from '../../stores/uiStore';
import { formatINR, getDiscountPercent } from '../../services/products';

export default function ProductCard({ product }) {
  const { toggleItem, isInWishlist } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);
  const { openCart, openQuickView, setCursorText, addToast } = useUIStore();

  const wishlisted = isInWishlist(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    addItem(product, { size: product.sizes?.[0], color: product.colors?.[0]?.name });
    addToast(`${product.name} added to bag`);
    openCart();
  };

  return (
    <div
      className="group relative flex flex-col"
      onMouseEnter={() => setCursorText('VIEW')}
      onMouseLeave={() => setCursorText('')}
    >
      {/* 3:4 Fashion Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#EDE3D5] mb-3.5">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Minimal Sale Badge */}
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-[#641C34] text-[#FFFBF4] font-ui text-[10px] uppercase tracking-[0.14em] px-2.5 py-1">
            -{discount}%
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleItem(product);
            addToast(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
          }}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 h-8 w-8 rounded-full bg-[#FFFBF4]/90 flex items-center justify-center text-[#241A17] hover:text-[#641C34] transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? 'fill-[#641C34] text-[#641C34]' : ''}`}
          />
        </button>

        {/* Hover Actions */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button
            onClick={handleQuickAdd}
            className="flex-1 bg-[#641C34] text-[#FFFBF4] py-2.5 font-ui text-[10px] uppercase tracking-[0.14em] hover:bg-[#481323] transition-colors flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              openQuickView(product);
            }}
            aria-label="Quick view"
            className="px-3 bg-[#FFFBF4] text-[#241A17] py-2.5 hover:bg-[#EDE3D5] transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <Link to={`/products/${product.slug}`} className="space-y-1">
        <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#C5A46D]">
          {product.category}
        </p>
        <h3 className="font-luxury text-lg md:text-xl text-[#241A17] group-hover:text-[#641C34] transition-colors leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center gap-2.5 pt-0.5">
          <span className="font-ui text-sm font-medium text-[#241A17]">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && (
            <span className="font-ui text-xs text-[#241A17]/45 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Colour Swatches */}
        {product.colors?.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1.5">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-3 w-3 rounded-full border border-[#241A17]/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}
      </Link>
    </div>
  );
}
