import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, MapPin, Ticket, CreditCard, Banknote } from 'lucide-react';
import { useCartStore, FREE_SHIPPING_THRESHOLD } from '../stores/cartStore';
import { useUIStore } from '../stores/uiStore';
import { formatINR } from '../services/products';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, getSubtotal, clearCart } = useCartStore();
  const addToast = useUIStore((s) => s.addToast);

  const subtotal = getSubtotal();
  const rawUser = localStorage.getItem('kalakruti-customer-user');
  const customer = rawUser ? JSON.parse(rawUser) : null;
  const customerToken = localStorage.getItem('kalakruti-customer-token');

  const [checkoutStep, setCheckoutStep] = useState(customerToken ? 'details' : 'auth');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');
  const [form, setForm] = useState({
    customerName: customer?.name || '',
    customerEmail: customer?.email || '',
    phone: customer?.phone || '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!customerToken) return;
    fetch(`${API_BASE}/api/customer/addresses`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setSavedAddresses(rows);
          setSelectedAddressId(String(rows[0].id));
        }
      })
      .catch(() => {});
  }, [customerToken]);

  const discount = appliedCoupon?.discount || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0 ? 0 : 99;
  const finalTotal = afterDiscount + shipping;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid coupon');
      setAppliedCoupon(data);
      addToast(`Coupon ${data.code} applied (-${formatINR(data.discount)})`);
    } catch (err) {
      setAppliedCoupon(null);
      addToast(err.message, 'error');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      addToast('Your bag is empty.', 'error');
      return;
    }

    const chosenAddr = savedAddresses.find((a) => String(a.id) === selectedAddressId);
    const shippingAddress = chosenAddr
      ? `${chosenAddr.address_line}, ${chosenAddr.city}, ${chosenAddr.state} - ${chosenAddr.pincode}`
      : `${form.addressLine}, ${form.city}, ${form.state} - ${form.pincode}`;

    setPlacing(true);
    try {
      if (paymentMethod === 'Razorpay') {
        const orderRes = await fetch(`${API_BASE}/api/checkout/create-razorpay-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items, couponCode: appliedCoupon?.code || '' }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) throw new Error(orderData.error || 'Could not initiate Razorpay');

        if (!window.Razorpay) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = resolve;
            script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
            document.body.appendChild(script);
          });
        }

        const options = {
          key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'KALAKRUTI',
          description: 'Tradition, Reimagined.',
          order_id: orderData.razorpayOrderId,
          prefill: {
            name: chosenAddr?.full_name || form.customerName,
            email: form.customerEmail,
            contact: chosenAddr?.phone || form.phone,
          },
          theme: { color: '#641C34' },
          handler: async (response) => {
            const verifyRes = await fetch(`${API_BASE}/api/checkout/verify-razorpay`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                customerName: chosenAddr?.full_name || form.customerName,
                customerEmail: form.customerEmail,
                phone: chosenAddr?.phone || form.phone,
                shippingAddress,
                items,
                couponCode: appliedCoupon?.code || '',
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              addToast(verifyData.error || 'Payment verification failed', 'error');
              return;
            }
            clearCart();
            addToast(`Payment successful! Order ${verifyData.orderId} confirmed.`);
            navigate('/account/orders');
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setPlacing(false);
        return;
      }

      const res = await fetch(`${API_BASE}/api/checkout/place-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: chosenAddr?.full_name || form.customerName,
          customerEmail: form.customerEmail,
          phone: chosenAddr?.phone || form.phone,
          shippingAddress,
          items,
          couponCode: appliedCoupon?.code || '',
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not place order');
      clearCart();
      addToast(`Order ${data.orderId} placed successfully!`);
      navigate('/account/orders');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Secure Checkout | Kalakruti</title>
      </Helmet>

      <div className="max-w-[1280px] mx-auto px-5 md:px-12 py-12">
        <div className="flex items-center gap-2 mb-8">
          <ShieldCheck className="w-5 h-5 text-[#641C34]" />
          <h1 className="font-luxury text-4xl">Secure Checkout</h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Stepped Checkout */}
          <div className="lg:col-span-7 space-y-8">
            {checkoutStep === 'auth' && (
              <div className="p-8 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-6">
                <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
                  STEP 1 OF 3
                </p>
                <h2 className="font-luxury text-3xl">How would you like to checkout?</h2>
                <p className="text-sm text-[#241A17]/75">
                  Sign in to access your saved addresses and order history, or continue as a guest.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <Link
                    to="/login?redirect=/checkout"
                    className="py-4 bg-[#641C34] text-[#FFFBF4] text-center font-ui text-xs uppercase tracking-[0.16em] hover:bg-[#481323] transition-colors"
                  >
                    Login to Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('details')}
                    className="py-4 border border-[#641C34] text-[#641C34] font-ui text-xs uppercase tracking-[0.16em] hover:bg-[#641C34]/5 transition-colors"
                  >
                    Continue as Guest
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 'details' && (
              <>
                {/* Saved Addresses */}
                {savedAddresses.length > 0 && (
                  <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-4">
                    <h2 className="font-luxury text-2xl flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#641C34]" /> Saved Addresses
                    </h2>
                    <div className="space-y-3">
                      {savedAddresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`block p-4 border cursor-pointer text-xs space-y-1 ${
                            selectedAddressId === String(addr.id)
                              ? 'border-[#641C34] bg-[#EDE3D5]/30'
                              : 'border-[#EDE3D5]'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-medium">
                            <input
                              type="radio"
                              name="savedAddr"
                              checked={selectedAddressId === String(addr.id)}
                              onChange={() => setSelectedAddressId(String(addr.id))}
                            />
                            <span>{addr.full_name} ({addr.label})</span>
                          </div>
                          <p className="text-[#241A17]/75 pl-5">
                            {addr.address_line}, {addr.city}, {addr.state} - {addr.pincode} · {addr.phone}
                          </p>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 text-xs cursor-pointer pt-1">
                        <input
                          type="radio"
                          name="savedAddr"
                          checked={selectedAddressId === 'new'}
                          onChange={() => setSelectedAddressId('new')}
                        />
                        <span>Use a new shipping address</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Contact & Address Form */}
                <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-4">
                  <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">
                    STEP 2 OF 3
                  </p>
                  <h2 className="font-luxury text-2xl">Contact &amp; Delivery Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <input
                      required
                      placeholder="Full Name"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address"
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                    />
                    <input
                      required
                      placeholder="Mobile Number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                    />
                    {selectedAddressId === 'new' && (
                      <>
                        <input
                          required
                          placeholder="PIN Code"
                          value={form.pincode}
                          onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                          className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                        />
                        <input
                          required
                          placeholder="House No, Street, Area"
                          value={form.addressLine}
                          onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                          className="sm:col-span-2 px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                        />
                        <input
                          required
                          placeholder="City"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                          className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                        />
                        <input
                          required
                          placeholder="State"
                          value={form.state}
                          onChange={(e) => setForm({ ...form, state: e.target.value })}
                          className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent"
                        />
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('payment')}
                    className="w-full py-3.5 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em] hover:bg-[#481323] transition-colors"
                  >
                    Continue to Payment
                  </button>
                </div>
              </>
            )}

            {checkoutStep === 'payment' && (
              <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">
                      STEP 3 OF 3
                    </p>
                    <h2 className="font-luxury text-2xl">Payment Method</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('details')}
                    className="text-xs text-[#641C34] underline"
                  >
                    Edit Details
                  </button>
                </div>
                <div className="space-y-3 text-sm">
                  <label className="flex items-center gap-3 p-4 border border-[#C5A46D]/40 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Razorpay'}
                      onChange={() => setPaymentMethod('Razorpay')}
                    />
                    <CreditCard className="w-4 h-4 text-[#641C34]" />
                    <span>Razorpay Secure (UPI, Cards, NetBanking, Wallets)</span>
                  </label>
                  <label className="flex items-center gap-3 p-4 border border-[#C5A46D]/40 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                    />
                    <Banknote className="w-4 h-4 text-[#641C34]" />
                    <span>Cash on Delivery (COD)</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary & Coupons */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 border border-[#C5A46D]/35 bg-[#EDE3D5]/35 space-y-5">
              <h2 className="font-luxury text-2xl border-b border-[#C5A46D]/30 pb-3">
                Order Summary
              </h2>

              <div className="space-y-3 max-h-60 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.key} className="flex justify-between text-xs">
                    <span>
                      {item.name} ({item.size}, {item.color}) × {item.quantity}
                    </span>
                    <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Coupon Code */}
              <div className="flex gap-2 pt-2">
                <div className="relative flex-1">
                  <Ticket className="w-4 h-4 text-[#641C34] absolute left-3 top-3" />
                  <input
                    placeholder="Coupon Code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="w-full pl-9 pr-3 py-2.5 border border-[#C5A46D]/45 bg-[#FFFBF4] text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-5 bg-[#241A17] text-[#FFFBF4] font-ui text-xs uppercase tracking-wider"
                >
                  Apply
                </button>
              </div>

              <div className="border-t border-[#C5A46D]/30 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#16A34A]">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatINR(shipping)}</span>
                </div>
                <div className="flex justify-between font-luxury text-2xl pt-2 border-t border-[#C5A46D]/30">
                  <span>Total</span>
                  <span>{formatINR(finalTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="w-full py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors disabled:opacity-60"
              >
                {placing ? 'Placing Order...' : `Place Order · ${formatINR(finalTotal)}`}
              </button>
              <Link to="/cart" className="block text-center text-xs text-[#641C34] underline">
                Return to Bag
              </Link>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
