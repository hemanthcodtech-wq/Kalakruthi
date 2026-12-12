import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search } from 'lucide-react';
import logo from '../../assets/logo.png';
import { useUIStore } from '../../stores/uiStore';
import { useCartStore } from '../../stores/cartStore';
import { useWishlistStore } from '../../stores/wishlistStore';
import { COLLECTIONS } from '../../services/catalogData';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'Kurtis', to: '/collections/kurtis' },
  { label: 'Half Sarees', to: '/collections/half-sarees' },
  { label: 'Indo-Western', to: '/collections/indo-western' },
  { label: 'Best Sellers', to: '/best-sellers' },
  { label: 'Sale', to: '/sale' },
];

export default function MobileMenu() {
  const { isMobileMenuOpen, closeMobileMenu, openSearch, openCart } = useUIStore();
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useWishlistStore((s) => s.items.length);

  return (
    <AnimatePresence>
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, x: '-100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '-100%' }}
          transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[60] bg-[#FFFBF4] textile-bg text-[#241A17] flex flex-col overflow-y-auto"
        >
          <div className="flex items-center justify-between px-5 h-16 border-b border-[#C5A46D]/30 bg-[#FFFBF4]/95 sticky top-0 z-10 shrink-0">
            <img src={logo} alt="Kalakruti" className="h-9 w-auto object-contain" />
            <button
              onClick={closeMobileMenu}
              aria-label="Close menu"
              className="p-2 text-[#641C34]"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-8 flex-1">
            <button
              onClick={() => {
                closeMobileMenu();
                openSearch();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 border border-[#C5A46D]/45 bg-[#FFFBF4] text-left text-xs font-ui uppercase tracking-[0.14em] text-[#241A17]/65"
            >
              <Search className="w-4 h-4 text-[#641C34]" />
              <span>Search kurtis, half sarees...</span>
            </button>

            <div className="space-y-3">
              <p className="font-ui text-[10px] uppercase tracking-[0.22em] text-[#C5A46D]">
                MENU
              </p>
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * idx }}
                >
                  <Link
                    to={item.to}
                    onClick={closeMobileMenu}
                    className="flex items-center justify-between py-1.5 font-luxury text-3xl text-[#241A17] hover:text-[#641C34] transition-colors border-b border-[#EDE3D5]/70"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs font-ui text-[#C5A46D]">→</span>
                  </Link>
                </motion.div>
              ))}
              <Link
                to="/shop"
                onClick={closeMobileMenu}
                className="flex items-center justify-between py-2 font-luxury text-3xl text-[#641C34]"
              >
                <span>Shop All</span>
                <span className="text-xs font-ui">→</span>
              </Link>
            </div>

            <div className="space-y-3">
              <p className="font-ui text-[10px] uppercase tracking-[0.22em] text-[#C5A46D]">
                FEATURED COLLECTIONS
              </p>
              <div className="grid grid-cols-3 gap-3">
                {COLLECTIONS.slice(0, 3).map((col) => (
                  <Link
                    key={col.slug}
                    to={`/collections/${col.slug}`}
                    onClick={closeMobileMenu}
                    className="group block"
                  >
                    <div className="aspect-[3/4] bg-[#EDE3D5] overflow-hidden mb-1.5 border border-[#C5A46D]/25">
                      <img
                        src={col.image}
                        alt={col.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <p className="font-luxury text-sm text-center text-[#241A17]">{col.name}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#C5A46D]/30 grid grid-cols-2 gap-3 font-ui text-[11px] uppercase tracking-[0.14em]">
              <Link
                to="/account"
                onClick={closeMobileMenu}
                className="py-3 border border-[#C5A46D]/45 bg-[#FFFBF4] text-center"
              >
                My Account
              </Link>
              <Link
                to="/wishlist"
                onClick={closeMobileMenu}
                className="py-3 border border-[#C5A46D]/45 bg-[#FFFBF4] text-center"
              >
                Wishlist ({wishlistCount})
              </Link>
              <Link
                to="/track-order"
                onClick={closeMobileMenu}
                className="py-3 border border-[#C5A46D]/45 bg-[#FFFBF4] text-center"
              >
                Track Order
              </Link>
              <button
                onClick={() => {
                  closeMobileMenu();
                  openCart();
                }}
                className="py-3 bg-[#641C34] text-[#FFFBF4] text-center"
              >
                Bag ({cartCount})
              </button>
            </div>

            <div className="pt-2 pb-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-[#241A17]/70 font-ui">
              <Link to="/about" onClick={closeMobileMenu}>About Us</Link>
              <Link to="/size-guide" onClick={closeMobileMenu}>Size Guide</Link>
              <Link to="/faqs" onClick={closeMobileMenu}>FAQs</Link>
              <Link to="/contact" onClick={closeMobileMenu}>Contact Us</Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
