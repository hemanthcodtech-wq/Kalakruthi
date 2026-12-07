import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import { useCartStore } from '../stores/cartStore';
import { formatINR } from '../services/products';

export default function Checkout() {
  const { items, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  return (
    <>
      <Helmet>
        <title>Checkout | Kalakruti</title>
      </Helmet>

      <div className="max-w-3xl mx-auto px-6 py-14">
        <div className="border border-[#C5A46D]/40 bg-[#FFFBF4] p-8 md:p-12 space-y-6 text-center">
          <ShieldCheck className="w-10 h-10 text-[#641C34] mx-auto stroke-[1.5]" />
          <h1 className="font-luxury text-4xl">Secure Shopify Checkout</h1>
          <p className="text-sm text-[#241A17]/75 max-w-lg mx-auto leading-relaxed">
            Kalakruti processes all payments securely through Shopify Checkout. You will be redirected to complete your shipping address, delivery method, and payment.
          </p>

          <div className="border-y border-[#EDE3D5] py-5 text-left space-y-2 max-w-md mx-auto">
            <div className="flex justify-between text-sm">
              <span>Items in Bag</span>
              <span>{items.reduce((s, i) => s + i.quantity, 0)}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <a
              href="https://kalakruti.shop/cart"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 hover:bg-[#481323] transition-colors"
            >
              Continue to Kalakruti Checkout <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              to="/cart"
              className="px-8 py-4 border border-[#C5A46D]/50 font-ui text-xs uppercase tracking-[0.18em]"
            >
              Return to Bag
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
