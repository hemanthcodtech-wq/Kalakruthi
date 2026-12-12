import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../../assets/logo.png';
import { useCartStore } from '../../stores/cartStore';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useUIStore } from '../../stores/uiStore';
import { COLLECTIONS } from '../../services/catalogData';

const LEFT_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'Kurtis', to: '/collections/kurtis', hasMega: true },
  { label: 'Half Sarees', to: '/collections/half-sarees', hasMega: true },
  { label: 'Indo-Western', to: '/collections/indo-western', hasMega: true },
];

const RIGHT_NAV_LINKS = [
  { label: 'Best Sellers', to: '/best-sellers' },
  { label: 'Sale', to: '/sale' },
];

const NAV_LINKS = [...LEFT_NAV_LINKS, ...RIGHT_NAV_LINKS];

export default function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const {
    openCart,
    openSearch,
    isMobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
  } = useUIStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    closeMobileMenu();
    setMegaOpen(false);
  }, [pathname, closeMobileMenu]);

  const isTransparent = isHome && !scrolled && !megaOpen;

  return (
    <header
      onMouseLeave={() => setMegaOpen(false)}
      className={`w-full transition-all duration-300 ${
        isTransparent
          ? 'bg-transparent text-[#FFFBF4] border-b border-[#FFFBF4]/15'
          : 'bg-[#FFFBF4]/95 backdrop-blur-md text-[#241A17] border-b border-[#C5A46D]/25'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between lg:grid lg:grid-cols-12">
        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            onClick={openMobileMenu}
            aria-label="Open menu"
            className="p-1.5 hover:opacity-75 transition-opacity"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Desktop Left Navigation */}
        <nav className="hidden lg:flex lg:col-span-5 items-center gap-5 xl:gap-6">
          {LEFT_NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onMouseEnter={() => setMegaOpen(Boolean(item.hasMega))}
              className="font-ui text-[11px] uppercase tracking-[0.14em] font-medium hover:text-[#C5A46D] transition-colors flex items-center gap-1 whitespace-nowrap"
            >
              {item.label}
              {item.hasMega && <ChevronDown className="w-3 h-3 opacity-60" />}
            </Link>
          ))}
        </nav>

        {/* Center Logo */}
        <Link
          to="/"
          className="flex items-center justify-center lg:col-span-2"
        >
          <img
            src={logo}
            alt="Kalakruti"
            className="h-10 md:h-12 w-auto object-contain transition-all duration-300"
          />
        </Link>

        {/* Right Nav & Icons */}
        <div className="flex items-center justify-end gap-4 md:gap-5 lg:col-span-5">
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 mr-2">
            {RIGHT_NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="font-ui text-[11px] uppercase tracking-[0.14em] font-medium hover:text-[#C5A46D] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button
            onClick={openSearch}
            aria-label="Search"
            className="p-1.5 hover:text-[#C5A46D] transition-colors"
          >
            <Search className="w-4 h-4 md:w-[18px] md:h-[18px]" />
          </button>

          <Link
            to="/account"
            aria-label="Account"
            className="hidden sm:inline-flex p-1.5 hover:text-[#C5A46D] transition-colors"
          >
            <User className="w-4 h-4 md:w-[18px] md:h-[18px]" />
          </Link>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-1.5 hover:text-[#C5A46D] transition-colors"
          >
            <Heart className="w-4 h-4 md:w-[18px] md:h-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-[#641C34] text-[#FFFBF4] text-[10px] font-ui flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            onClick={openCart}
            aria-label="Shopping Bag"
            className="relative p-1.5 hover:text-[#C5A46D] transition-colors"
          >
            <ShoppingBag className="w-4 h-4 md:w-[18px] md:h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-[#641C34] text-[#FFFBF4] text-[10px] font-ui flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="hidden lg:block absolute left-0 right-0 bg-[#FFFBF4] text-[#241A17] border-b border-[#C5A46D]/30 shadow-sm"
          >
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-3 space-y-3 border-r border-[#EDE3D5] pr-6">
                <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">
                  Collections
                </p>
                <ul className="space-y-2.5">
                  {COLLECTIONS.map((col) => (
                    <li key={col.slug}>
                      <Link
                        to={`/collections/${col.slug}`}
                        className="font-luxury text-lg hover:text-[#641C34] transition-colors block"
                      >
                        {col.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      to="/shop"
                      className="font-ui text-xs uppercase tracking-[0.14em] text-[#641C34] pt-2 inline-block underline underline-offset-4"
                    >
                      Shop All
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-9 grid grid-cols-3 gap-6">
                {COLLECTIONS.slice(0, 3).map((col) => (
                  <Link
                    key={col.slug}
                    to={`/collections/${col.slug}`}
                    className="group block"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#EDE3D5] mb-3">
                      <img
                        src={col.image}
                        alt={col.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <h4 className="font-luxury text-xl text-[#241A17] group-hover:text-[#641C34]">
                      {col.name}
                    </h4>
                    <p className="text-xs text-[#241A17]/70 mt-0.5 line-clamp-1">
                      {col.subtitle}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
