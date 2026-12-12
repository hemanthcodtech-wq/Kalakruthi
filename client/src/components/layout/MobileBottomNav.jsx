import { Link, useLocation } from 'react-router-dom';
import { Home, Sparkles, Heart, ShoppingBag, User } from 'lucide-react';
import { useCartStore } from '../../stores/cartStore';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useUIStore } from '../../stores/uiStore';

export default function MobileBottomNav() {
  const { pathname } = useLocation();
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const openCart = useUIStore((s) => s.openCart);

  // Hide on product details or checkout so it doesn't obscure sticky purchase controls
  if (pathname.startsWith('/products/') || pathname === '/checkout') {
    return null;
  }

  const navItemClass = (active) =>
    `relative flex flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-ui tracking-wide transition-colors ${
      active ? 'text-[#641C34] font-semibold' : 'text-[#241A17]/65 hover:text-[#641C34]'
    }`;

  const iconWrapClass = (active) =>
    `relative p-1.5 rounded-full transition-colors ${
      active ? 'bg-[#641C34]/10 text-[#641C34]' : ''
    }`;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFBF4]/95 backdrop-blur-md border-t border-[#C5A46D]/35 shadow-[0_-4px_20px_rgba(36,26,23,0.06)] h-[68px] px-2 grid grid-cols-5 items-center">
      <Link to="/" className={navItemClass(pathname === '/')}>
        <span className={iconWrapClass(pathname === '/')}>
          <Home className="w-5 h-5 stroke-[1.5]" />
        </span>
        <span>Home</span>
      </Link>

      <Link to="/shop" className={navItemClass(pathname === '/shop')}>
        <span className={iconWrapClass(pathname === '/shop')}>
          <Sparkles className="w-5 h-5 stroke-[1.5]" />
        </span>
        <span>Shop</span>
      </Link>

      <Link to="/wishlist" className={navItemClass(pathname === '/wishlist')}>
        <span className={iconWrapClass(pathname === '/wishlist')}>
          <Heart className="w-5 h-5 stroke-[1.5]" />
          {wishlistCount > 0 && (
            <span className="absolute -top-0.5 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#641C34] text-[#FFFBF4] text-[9px] font-semibold flex items-center justify-center ring-2 ring-[#FFFBF4]">
              {wishlistCount}
            </span>
          )}
        </span>
        <span>Wishlist</span>
      </Link>

      <button onClick={openCart} className={navItemClass(false)}>
        <span className={iconWrapClass(false)}>
          <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#641C34] text-[#FFFBF4] text-[9px] font-semibold flex items-center justify-center ring-2 ring-[#FFFBF4]">
              {cartCount}
            </span>
          )}
        </span>
        <span>Bag</span>
      </button>

      <Link
        to="/account"
        className={navItemClass(pathname.startsWith('/account'))}
      >
        <span className={iconWrapClass(pathname.startsWith('/account'))}>
          <User className="w-5 h-5 stroke-[1.5]" />
        </span>
        <span>Account</span>
      </Link>
    </nav>
  );
}
