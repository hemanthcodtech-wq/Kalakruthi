import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Package, MapPin, Heart, Truck, ShoppingBag } from 'lucide-react';
import { useWishlistStore } from '../stores/wishlistStore';
import { useCartStore } from '../stores/cartStore';
import { formatINR } from '../services/products';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function Account() {
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const rawUser = localStorage.getItem('kalakruti-customer-user');
  const user = rawUser ? JSON.parse(rawUser) : { name: 'Kalakruti Member', email: '' };
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('kalakruti-customer-token');
    if (!token) return;
    fetch(`${API_BASE}/api/customer/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.orderCount === 'number') {
          setOrderCount(data.orderCount);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Helmet>
        <title>Dashboard | My Account | Kalakruti</title>
      </Helmet>

      <div className="space-y-8">
        <div className="border-b border-[#EDE3D5] pb-5">
          <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
            OVERVIEW
          </p>
          <h1 className="font-luxury text-4xl text-[#241A17]">
            Welcome, {user.name}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-2">
            <Package className="w-5 h-5 text-[#641C34]" />
            <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#241A17]/60">
              My Orders
            </p>
            <p className="font-luxury text-3xl">{orderCount}</p>
          </div>
          <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-2">
            <Heart className="w-5 h-5 text-[#641C34]" />
            <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#241A17]/60">
              Saved Wishlist
            </p>
            <p className="font-luxury text-3xl">{wishlistCount}</p>
          </div>
          <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-2">
            <ShoppingBag className="w-5 h-5 text-[#641C34]" />
            <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#241A17]/60">
              Items in Bag
            </p>
            <p className="font-luxury text-3xl">{cartCount}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/account/orders"
            className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] hover:border-[#641C34] transition-colors space-y-2"
          >
            <Package className="w-6 h-6 text-[#641C34]" />
            <h2 className="font-luxury text-2xl">My Orders</h2>
            <p className="text-xs text-[#241A17]/70">
              View your order history, invoices, and fulfilment status.
            </p>
          </Link>
          <Link
            to="/account/trackings"
            className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] hover:border-[#641C34] transition-colors space-y-2"
          >
            <Truck className="w-6 h-6 text-[#641C34]" />
            <h2 className="font-luxury text-2xl">Order Trackings</h2>
            <p className="text-xs text-[#241A17]/70">
              Track your parcel milestones from dispatch to doorstep delivery.
            </p>
          </Link>
        </div>
      </div>
    </>
  );
}

export function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('kalakruti-customer-token');
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${API_BASE}/api/customer/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setOrders(Array.isArray(rows) ? rows : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Helmet>
        <title>My Orders | Kalakruti</title>
      </Helmet>
      <div className="space-y-6">
        <div className="border-b border-[#EDE3D5] pb-4">
          <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
            ORDER HISTORY
          </p>
          <h1 className="font-luxury text-4xl">My Orders</h1>
        </div>

        {loading ? (
          <div className="p-10 border border-[#C5A46D]/35 bg-[#FFFBF4] text-center text-sm text-[#241A17]/60">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 border border-[#C5A46D]/35 bg-[#FFFBF4] text-center space-y-4">
            <Package className="w-8 h-8 text-[#C5A46D] mx-auto stroke-[1.5]" />
            <p className="font-luxury text-2xl">No orders placed yet</p>
            <p className="text-xs text-[#241A17]/70 max-w-md mx-auto">
              Once you place an order, your order details, payment status, and tracking updates will appear here.
            </p>
            <Link
              to="/shop"
              className="inline-block px-6 py-3 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div
                key={o.id}
                className="p-5 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE3D5] pb-3">
                  <div>
                    <span className="font-luxury text-2xl text-[#641C34]">{o.id}</span>
                    <span className="text-xs text-[#241A17]/60 ml-3">
                      {o.created_at ? String(o.created_at).slice(0, 10) : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-ui">
                    <span className="px-2.5 py-1 bg-[#EDE3D5] text-[#241A17]">
                      {o.payment_method} · {o.payment_status}
                    </span>
                    <span className="px-2.5 py-1 bg-[#641C34] text-[#FFFBF4]">
                      {o.order_status}
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs">
                  {(Array.isArray(o.items) ? o.items : []).map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        {item.name} ({item.size}, {item.color}) × {item.quantity}
                      </span>
                      <span>{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#EDE3D5] text-sm font-medium">
                  <span>Total Paid</span>
                  <span>{formatINR(o.total_amount)}</span>
                </div>

                {/* Tracking Details */}
                <div className="pt-2 border-t border-[#EDE3D5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#241A17]/75">
                  <div className="flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 text-[#641C34]" />
                    {o.tracking_number ? (
                      <span>
                        Courier: <strong>{o.courier_name || 'Assigned'}</strong> · Tracking:{' '}
                        <strong>{o.tracking_number}</strong>
                      </span>
                    ) : (
                      <span>Status: {o.order_status} · Preparing for dispatch</span>
                    )}
                  </div>
                  {o.tracking_url ? (
                    <a
                      href={o.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#641C34] underline underline-offset-4"
                    >
                      Live Track →
                    </a>
                  ) : (
                    <Link
                      to="/account/trackings"
                      className="text-[#641C34] underline underline-offset-4"
                    >
                      View Milestones →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function SavedAddresses() {
  return (
    <>
      <Helmet>
        <title>Saved Addresses | Kalakruti</title>
      </Helmet>
      <div className="space-y-6">
        <div className="border-b border-[#EDE3D5] pb-4">
          <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
            DELIVERY DETAILS
          </p>
          <h1 className="font-luxury text-4xl">Saved Addresses</h1>
        </div>
        <div className="p-10 border border-[#C5A46D]/35 bg-[#FFFBF4] text-center space-y-3">
          <MapPin className="w-8 h-8 text-[#C5A46D] mx-auto stroke-[1.5]" />
          <p className="text-sm text-[#241A17]/75">
            Your saved delivery addresses from checkout will appear here.
          </p>
        </div>
      </div>
    </>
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

      <div className="space-y-8">
        <div className="border-b border-[#EDE3D5] pb-4">
          <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
            ORDER STATUS
          </p>
          <h1 className="font-luxury text-4xl">Trackings</h1>
          <p className="text-sm text-[#241A17]/75 mt-1">
            Enter your Kalakruti order number to view verified fulfilment milestones.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (orderId.trim()) setSubmitted(true);
          }}
          className="flex border border-[#C5A46D]/50 bg-[#FFFBF4] max-w-xl"
        >
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Order Number (e.g., KK-2041)"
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
          <div className="p-6 md:p-8 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-6 max-w-xl">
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
