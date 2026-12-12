import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { BRAND_INFO } from '../services/catalogData';

function PolicyLayout({ title, subtitle, children }) {
  return (
    <>
      <Helmet>
        <title>{title} | Kalakruti</title>
      </Helmet>
      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          {subtitle || 'KALAKRUTI POLICIES'}
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">{title}</h1>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-14">
        <div className="p-6 md:p-10 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-5 text-sm text-[#241A17]/80 leading-relaxed">
          {children}
        </div>
      </div>
    </>
  );
}

export function ShippingPolicy() {
  return (
    <PolicyLayout title="Shipping Policy" subtitle="DELIVERY & FULFILMENT">
      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">1. Order Processing &amp; Dispatch</h2>
        <p>
          All confirmed orders are processed and dispatched within <strong>2 to 5 business days</strong>{' '}
          (Monday to Saturday, excluding public holidays). Orders placed on Sundays or public
          holidays are processed on the next working business day.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">2. Domestic Shipping (Within India)</h2>
        <p>
          Standard domestic delivery across India takes an additional <strong>3 to 7 business days</strong>{' '}
          post-dispatch, depending on the delivery PIN code and courier partner serviceability.
        </p>
        <p>
          We offer <strong>Free Shipping</strong> on all domestic purchases above <strong>₹1,500</strong>.
          For orders below ₹1,500, standard shipping charges are clearly calculated and displayed
          at checkout prior to payment confirmation via Razorpay.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">3. International Shipping</h2>
        <p>
          International shipping is available to select countries with an estimated delivery
          timeline of <strong>7 to 21 business days</strong> post-dispatch. Shipping charges are
          calculated based on parcel weight, dimensions, and destination. Any applicable import
          duties, local taxes, or customs clearance charges are borne by the customer.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">4. Order Tracking &amp; Delays</h2>
        <p>
          Once your order is dispatched, a tracking number and courier link will be shared via
          email/SMS. While we strive to meet all stated timelines, unforeseen courier delays,
          weather conditions, or regional restrictions may occasionally affect transit times.
        </p>
      </div>

      <div className="space-y-2 pt-2 border-t border-[#EDE3D5]">
        <h2 className="font-luxury text-2xl text-[#641C34]">5. Legal Entity &amp; Customer Support</h2>
        <p>
          In accordance with the Consumer Protection (E-Commerce) Rules, 2020, for any shipping
          or delivery-related assistance, please contact:
        </p>
        <p className="text-xs text-[#241A17]/75">
          <strong>{BRAND_INFO.legalName}</strong>
          <br />
          {BRAND_INFO.address}
          <br />
          Email: {BRAND_INFO.email} | Phone: {BRAND_INFO.phones.join(' / ')}
          <br />
          Support Hours: {BRAND_INFO.supportHours}
        </p>
      </div>
    </PolicyLayout>
  );
}

export function RefundPolicy() {
  return (
    <PolicyLayout title="Refund & Exchange Policy" subtitle="RETURNS &amp; EXCHANGES">
      {/* Quick Highlights Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-[#EDE3D5]">
        <div className="p-4 bg-[#EDE3D5]/45 border border-[#C5A46D]/30 text-center">
          <p className="font-luxury text-xl text-[#641C34]">7-Day Window</p>
          <p className="text-xs text-[#241A17]/70 mt-1">Size exchanges from delivery</p>
        </div>
        <div className="p-4 bg-[#EDE3D5]/45 border border-[#C5A46D]/30 text-center">
          <p className="font-luxury text-xl text-[#641C34]">5–7 Business Days</p>
          <p className="text-xs text-[#241A17]/70 mt-1">Approved Razorpay refund credit</p>
        </div>
        <div className="p-4 bg-[#EDE3D5]/45 border border-[#C5A46D]/30 text-center">
          <p className="font-luxury text-xl text-[#641C34]">Original Tags Intact</p>
          <p className="text-xs text-[#241A17]/70 mt-1">Unused &amp; unwashed condition</p>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">1. Returns &amp; Monetary Refunds</h2>
        <p>
          Kalakruti does not accept general returns or issue direct monetary refunds unless a
          product arrives <strong>damaged, defective, or incorrect</strong>.
        </p>
        <p>
          If an eligible refund is approved after quality verification, the amount will be
          credited back to your <strong>original payment method via Razorpay</strong> within{' '}
          <strong>5 to 7 business days</strong>.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">2. Size Exchanges</h2>
        <p>
          Size exchanges are permitted within <strong>7 days of delivery</strong>. Returned items
          must be unused, unwashed, and have all original tags, labels, and packaging intact.
          Customers are responsible for return shipping charges for size exchanges. If the
          requested size is unavailable, a store credit voucher will be issued.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">3. How to Raise a Request</h2>
        <p>
          To initiate a size exchange or report a damaged/incorrect item, email{' '}
          <strong>{BRAND_INFO.email}</strong> within 7 days of delivery with your order number,
          clear photographs, and a continuous <strong>unboxing video</strong> showing the parcel
          seal and defect.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">4. International Orders</h2>
        <p>
          Returns and size exchanges are not accepted for international/overseas orders.
        </p>
      </div>

      <div className="space-y-2 pt-2 border-t border-[#EDE3D5]">
        <h2 className="font-luxury text-2xl text-[#641C34]">5. Legal Entity &amp; Grievance Contact</h2>
        <p className="text-xs text-[#241A17]/75">
          <strong>{BRAND_INFO.legalName}</strong>
          <br />
          {BRAND_INFO.address}
          <br />
          Email: {BRAND_INFO.email} | Phone: {BRAND_INFO.phones.join(' / ')}
          <br />
          Support Hours: {BRAND_INFO.supportHours}
        </p>
      </div>
    </PolicyLayout>
  );
}

export function CancellationPolicy() {
  return (
    <PolicyLayout title="Cancellation Policy" subtitle="ORDER CANCELLATIONS">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-[#EDE3D5]">
        <div className="p-4 bg-[#EDE3D5]/45 border border-[#C5A46D]/30 text-center">
          <p className="font-luxury text-xl text-[#641C34]">12 Hours</p>
          <p className="text-xs text-[#241A17]/70 mt-1">Cancellation request window</p>
        </div>
        <div className="p-4 bg-[#EDE3D5]/45 border border-[#C5A46D]/30 text-center">
          <p className="font-luxury text-xl text-[#641C34]">Pre-Dispatch</p>
          <p className="text-xs text-[#241A17]/70 mt-1">Valid before shipment</p>
        </div>
        <div className="p-4 bg-[#EDE3D5]/45 border border-[#C5A46D]/30 text-center">
          <p className="font-luxury text-xl text-[#641C34]">5–7 Business Days</p>
          <p className="text-xs text-[#241A17]/70 mt-1">Razorpay refund credit</p>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">1. Cancellation Window</h2>
        <p>
          Orders can be cancelled within <strong>12 hours of placement</strong>, provided the
          order has not yet been dispatched. Once an order has been handed over to our
          courier partner, it cannot be cancelled.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">2. How to Request a Cancellation</h2>
        <p>
          Email <strong>{BRAND_INFO.email}</strong> or call{' '}
          <strong>{BRAND_INFO.phones.join(' / ')}</strong> with your order number and
          cancellation request.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">3. Refund for Cancelled Orders</h2>
        <p>
          For prepaid orders cancelled within the eligible window, the full amount will be
          refunded to your <strong>original payment method via Razorpay</strong> within{' '}
          <strong>5 to 7 business days</strong>.
        </p>
      </div>
      <div className="space-y-2 pt-2 border-t border-[#EDE3D5]">
        <h2 className="font-luxury text-2xl text-[#641C34]">4. Grievance Officer &amp; Legal Entity</h2>
        <p>
          In accordance with the Consumer Protection (E-Commerce) Rules, 2020 and Razorpay
          merchant compliance guidelines, for any cancellation or refund assistance, contact:
        </p>
        <p className="text-xs text-[#241A17]/75">
          <strong>{BRAND_INFO.legalName}</strong>
          <br />
          {BRAND_INFO.address}
          <br />
          Email: {BRAND_INFO.email} | Phone: {BRAND_INFO.phones.join(' / ')}
          <br />
          Support Hours: {BRAND_INFO.supportHours}
        </p>
      </div>
    </PolicyLayout>
  );
}

export function PrivacyPolicy() {
  return (
    <PolicyLayout title="Privacy Policy" subtitle="DATA &amp; PRIVACY">
      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">1. Legal Compliance &amp; Scope</h2>
        <p>
          This Privacy Policy is published in compliance with the Information Technology Act,
          2000, the Information Technology (Reasonable Security Practices and Procedures and
          Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data
          Protection Act, 2023. It governs how <strong>{BRAND_INFO.legalName}</strong> collects,
          uses, stores, and protects your personal data.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">2. Information We Collect</h2>
        <p>
          We collect only the personal information necessary to fulfil your orders and provide
          customer support, including your full name, email address, mobile number, shipping
          and billing addresses, and order history.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">3. Payment Security (Razorpay)</h2>
        <p>
          All online payments are processed securely through <strong>Razorpay / Shopify Checkout</strong>,
          which adheres to <strong>PCI-DSS</strong> security standards. Kalakruti does not
          collect, process, or store your raw credit/debit card numbers, CVV, or UPI PINs on
          its servers.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">4. Cookies, Sharing &amp; Your Rights</h2>
        <p>
          We use essential cookies to maintain your shopping bag and session preferences. We
          do not sell or rent your personal data to third parties; data is shared only with
          verified logistics and payment partners (such as Razorpay) strictly to complete your
          order. You may request access, correction, or deletion of your personal data at any
          time.
        </p>
      </div>

      <div className="space-y-2 pt-2 border-t border-[#EDE3D5]">
        <h2 className="font-luxury text-2xl text-[#641C34]">5. Grievance Officer</h2>
        <p className="text-xs text-[#241A17]/75">
          <strong>{BRAND_INFO.legalName}</strong>
          <br />
          {BRAND_INFO.address}
          <br />
          Email: {BRAND_INFO.email} | Phone: {BRAND_INFO.phones.join(' / ')}
          <br />
          Support Hours: {BRAND_INFO.supportHours}
        </p>
      </div>
    </PolicyLayout>
  );
}

export function TermsOfService() {
  return (
    <PolicyLayout title="Terms of Service" subtitle="TERMS &amp; CONDITIONS">
      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">1. Acceptance &amp; Electronic Record</h2>
        <p>
          This document is an electronic record under the Information Technology Act, 2000. By
          accessing or purchasing from Kalakruti (<strong>{BRAND_INFO.legalName}</strong>), you
          agree to be bound by these Terms of Service, our Privacy Policy, Shipping Policy,
          Cancellation Policy, and Refund &amp; Exchange Policy.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">2. Products, Pricing &amp; Taxes</h2>
        <p>
          All prices are listed in Indian Rupees (INR) and are inclusive of applicable GST
          unless stated otherwise. We strive for accurate product photography and descriptions;
          minor colour variations may occur due to screen settings or handcrafted weaves.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">3. Payments &amp; Razorpay Compliance</h2>
        <p>
          Payments are accepted via UPI, credit/debit cards, net banking, and supported wallets
          through <strong>Razorpay / Shopify Checkout</strong>. Orders are confirmed only upon
          successful payment authorization. In case of failed transactions where funds are
          debited, auto-reversal follows standard banking/Razorpay timelines.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">4. Intellectual Property &amp; Liability</h2>
        <p>
          All trademarks, logos, product photography, and content on this website belong to{' '}
          {BRAND_INFO.legalName}. Unauthorized reproduction is prohibited. Our liability for
          any claim shall not exceed the order value paid by the customer.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="font-luxury text-2xl text-[#641C34]">5. Governing Law &amp; Grievance Redressal</h2>
        <p>
          These Terms of Service are governed by the laws of India, including the Consumer
          Protection Act, 2019, with exclusive jurisdiction in the courts of Telangana, India.
          For grievances, contact <strong>{BRAND_INFO.email}</strong> or{' '}
          <strong>{BRAND_INFO.phones.join(' / ')}</strong>.
        </p>
      </div>
    </PolicyLayout>
  );
}

export function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-24 text-center space-y-5">
      <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#C5A46D]">404</p>
      <h1 className="font-luxury text-5xl">Page Not Found</h1>
      <p className="text-sm text-[#241A17]/70">
        The page you are looking for may have been moved or no longer exists.
      </p>
      <Link
        to="/"
        className="inline-block px-7 py-3.5 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
      >
        Return Home
      </Link>
    </div>
  );
}
