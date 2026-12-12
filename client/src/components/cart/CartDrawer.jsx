import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore, FREE_SHIPPING_THRESHOLD } from '../../stores/cartStore';
import { useUIStore } from '../../stores/uiStore';
import { formatINR } from '../../services/products';

export default function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { items, removeItem, updateQuantity, getSubtotal, getFreeShippingRemaining } =
    useCartStore();

  const subtotal = getSubtotal();
  const remaining = getFreeShippingRemaining();
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-[#241A17]/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FFFBF4] text-[#241A17] flex flex-col border-l border-[#C5A46D]/30"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#EDE3D5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#641C34]" />
                <h2 className="font-luxury text-2xl">Your Shopping Bag</h2>
              </div>
              <button onClick={closeCart} aria-label="Close bag" className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="px-6 py-3.5 bg-[#EDE3D5]/50 border-b border-[#EDE3D5]">
              <p className="font-ui text-xs text-[#241A17]/85 mb-2">
                {remaining > 0 ? (
                  <>
                    You&apos;re <span className="font-semibold text-[#641C34]">{formatINR(remaining)}</span> away from{' '}
                    <span className="font-semibold">Free Shipping</span>
                  </>
                ) : (
                  <span className="text-[#641C34] font-medium">
                    ✦ You&apos;ve unlocked Free Shipping on this order!
                  </span>
                )}
              </p>
              <div className="h-1 w-full bg-[#D8B4AC]/40 overflow-hidden">
                <div
                  className="h-full bg-[#641C34] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#C5A46D] mb-4 stroke-[1.25]" />
                  <p className="font-luxury text-2xl mb-2">Your bag is empty</p>
                  <p className="text-sm text-[#241A17]/65 mb-6 max-w-xs">
                    Explore our contemporary kurtis, half sarees, and Indo-Western silhouettes.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeCart}
                    className="px-6 py-3 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
                  >
                    Explore Collections
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-5 border-b border-[#EDE3D5]"
                  >
                    <Link
                      to={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="w-20 h-26 bg-[#EDE3D5] shrink-0 overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/products/${item.slug}`}
                            onClick={closeCart}
                            className="font-luxury text-lg leading-snug hover:text-[#641C34]"
                          >
                            {item.name}
                          </Link>
                          <button
                            onClick={() => removeItem(item.key)}
                            aria-label="Remove item"
                            className="text-[#241A17]/40 hover:text-[#641C34]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#241A17]/65 mt-1">
                          Size: {item.size} · {item.color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-[#C5A46D]/40">
                          <button
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="p-1.5 hover:bg-[#EDE3D5]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-ui">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="p-1.5 hover:bg-[#EDE3D5]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-ui text-sm font-medium">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#EDE3D5] bg-[#FFFBF4] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-ui text-xs uppercase tracking-[0.15em] text-[#241A17]/70">
                    Subtotal
                  </span>
                  <span className="font-luxury text-2xl">{formatINR(subtotal)}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={closeCart}
                    className="py-3 border border-[#641C34] text-[#641C34] text-center font-ui text-xs uppercase tracking-[0.14em] hover:bg-[#641C34]/5 transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeCart}
                    className="py-3 bg-[#641C34] text-[#FFFBF4] text-center font-ui text-xs uppercase tracking-[0.14em] hover:bg-[#481323] transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
