import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { useCartStore, FREE_SHIPPING_THRESHOLD } from '../stores/cartStore';
import { formatINR } from '../services/products';

export default function Cart() {
  const { items, removeItem, updateQuantity, getSubtotal, getFreeShippingRemaining } =
    useCartStore();

  const subtotal = getSubtotal();
  const remaining = getFreeShippingRemaining();

  return (
    <>
      <Helmet>
        <title>Shopping Bag | Kalakruti</title>
      </Helmet>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <h1 className="font-luxury text-4xl md:text-5xl mb-8">Shopping Bag</h1>

        {items.length === 0 ? (
          <div className="py-20 text-center border border-[#EDE3D5] space-y-4">
            <p className="font-luxury text-3xl">Your shopping bag is empty</p>
            <Link
              to="/shop"
              className="inline-block px-7 py-3.5 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-6">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-5 pb-6 border-b border-[#EDE3D5]"
                >
                  <Link
                    to={`/products/${item.slug}`}
                    className="w-24 h-32 bg-[#EDE3D5] shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between gap-4">
                      <div>
                        <Link
                          to={`/products/${item.slug}`}
                          className="font-luxury text-2xl hover:text-[#641C34]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#241A17]/65 mt-1">
                          Size: {item.size} · Colour: {item.color}
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.key)}
                        aria-label="Remove"
                        className="text-[#241A17]/40 hover:text-[#641C34]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <div className="flex items-center border border-[#C5A46D]/40">
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-2 hover:bg-[#EDE3D5]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-xs font-ui">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-2 hover:bg-[#EDE3D5]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-ui text-base font-medium">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 border border-[#C5A46D]/35 bg-[#EDE3D5]/35 p-6 md:p-8 h-fit space-y-5">
              <h2 className="font-luxury text-2xl border-b border-[#C5A46D]/30 pb-3">
                Order Summary
              </h2>
              <div className="flex justify-between text-sm">
                <span className="text-[#241A17]/75">Subtotal</span>
                <span className="font-medium">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#241A17]/75">Shipping</span>
                <span>
                  {remaining === 0
                    ? 'Free'
                    : `Calculated at checkout (Free above ${formatINR(FREE_SHIPPING_THRESHOLD)})`}
                </span>
              </div>
              <div className="border-t border-[#C5A46D]/30 pt-4 flex justify-between items-center">
                <span className="font-ui text-xs uppercase tracking-[0.15em]">
                  Estimated Total
                </span>
                <span className="font-luxury text-2xl">{formatINR(subtotal)}</span>
              </div>
              <Link
                to="/checkout"
                className="block w-full py-4 bg-[#641C34] text-[#FFFBF4] text-center font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
