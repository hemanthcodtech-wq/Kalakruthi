import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Package, MapPin, Heart, LogOut } from 'lucide-react';

export function Account() {
  return (
    <>
      <Helmet>
        <title>My Account | Kalakruti</title>
      </Helmet>
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-16 space-y-10">
        <div className="border-b border-[#EDE3D5] pb-6 flex items-center justify-between">
          <div>
            <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
              CUSTOMER DASHBOARD
            </p>
            <h1 className="font-luxury text-4xl md:text-5xl">My Account</h1>
          </div>
          <Link
            to="/login"
            className="font-ui text-xs uppercase tracking-[0.14em] text-[#641C34] inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/account/orders"
            className="p-6 border border-[#C5A46D]/35 hover:border-[#641C34] transition-colors space-y-2"
          >
            <Package className="w-6 h-6 text-[#641C34]" />
            <h2 className="font-luxury text-2xl">My Orders</h2>
            <p className="text-xs text-[#241A17]/70">
              View order history, status, and tracking updates.
            </p>
          </Link>
          <Link
            to="/account/addresses"
            className="p-6 border border-[#C5A46D]/35 hover:border-[#641C34] transition-colors space-y-2"
          >
            <MapPin className="w-6 h-6 text-[#641C34]" />
            <h2 className="font-luxury text-2xl">Saved Addresses</h2>
            <p className="text-xs text-[#241A17]/70">
              Manage your shipping and billing addresses.
            </p>
          </Link>
          <Link
            to="/wishlist"
            className="p-6 border border-[#C5A46D]/35 hover:border-[#641C34] transition-colors space-y-2"
          >
            <Heart className="w-6 h-6 text-[#641C34]" />
            <h2 className="font-luxury text-2xl">Wishlist</h2>
            <p className="text-xs text-[#241A17]/70">
              Revisit your saved kurtis, half sarees, and fusion wear.
            </p>
          </Link>
        </div>
      </div>
    </>
  );
}

export function MyOrders() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-14 space-y-6">
      <h1 className="font-luxury text-4xl">My Orders</h1>
      <div className="p-10 border border-[#EDE3D5] text-center space-y-4">
        <p className="text-sm text-[#241A17]/75">
          Sign in with your Shopify customer account to view your verified order history.
        </p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
        >
          Explore Collections
        </Link>
      </div>
    </div>
  );
}

export function SavedAddresses() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-14 space-y-6">
      <h1 className="font-luxury text-4xl">Saved Addresses</h1>
      <div className="p-10 border border-[#EDE3D5] text-center text-sm text-[#241A17]/75">
        Your saved delivery addresses from Shopify Checkout will appear here.
      </div>
    </div>
  );
}

export function TrackOrder() {
  const [orderId, setOrderId] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const milestones = [
    'Order Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
  ];

  return (
    <>
      <Helmet>
        <title>Track Order | Kalakruti</title>
      </Helmet>

      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          ORDER STATUS
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#241A17]/75 max-w-xl mx-auto mt-3">
          Enter your Kalakruti order number to view verified fulfilment milestones.
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-14 space-y-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (orderId.trim()) setSubmitted(true);
          }}
          className="flex border border-[#C5A46D]/50 bg-[#FFFBF4]"
        >
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Order Number (e.g., KK-1024)"
            className="flex-1 px-4 py-3.5 bg-transparent text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="px-8 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em] hover:bg-[#481323] transition-colors"
          >
            Track
          </button>
        </form>

        {submitted && (
          <div className="p-6 md:p-8 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-6">
            <div className="flex items-center justify-between border-b border-[#EDE3D5] pb-4">
              <span className="font-luxury text-2xl">Order #{orderId}</span>
              <span className="font-ui text-[10px] uppercase tracking-[0.16em] px-3 py-1 bg-[#EDE3D5] text-[#641C34]">
                Lookup Ready
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center pt-2">
              {milestones.map((step, idx) => (
                <div key={step} className="space-y-2">
                  <div
                    className={`h-2.5 w-2.5 rounded-full mx-auto ${
                      idx === 0 ? 'bg-[#641C34]' : 'bg-[#EDE3D5]'
                    }`}
                  />
                  <p className="font-ui text-[10px] text-[#241A17]/70 leading-tight">
                    {step}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#241A17]/75 text-center pt-2">
              For live courier tracking, please check your dispatch confirmation email or contact{' '}
              <span className="text-[#641C34] font-medium">kalakruti.stores@gmail.com</span>.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
