import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { BRAND_INFO } from '../../services/catalogData';
import { useUIStore } from '../../stores/uiStore';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !consent) {
      addToast('Please enter your email and accept marketing updates.', 'error');
      return;
    }
    addToast('Thank you for joining the Kalakruti story.');
    setEmail('');
    setConsent(false);
  };

  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#481323] text-[#FFFBF4] border-t border-[#C5A46D]/30 pb-20 lg:pb-0">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-luxury text-3xl tracking-[0.12em] text-[#FFFBF4]">
            {BRAND_INFO.name}
          </h3>
          <p className="font-editorial italic text-[#C5A46D] text-lg">
            {BRAND_INFO.tagline}
          </p>
          <p className="text-sm text-[#FFFBF4]/75 leading-relaxed max-w-sm">
            {BRAND_INFO.supportingTagline} Contemporary Indian women&apos;s
            fashion crafted for everyday grace and memorable celebrations.
          </p>
          <p className="text-xs text-[#FFFBF4]/60 pt-2">
            {BRAND_INFO.address}
          </p>
        </div>

        {/* Shop */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="font-ui text-xs uppercase tracking-[0.18em] text-[#C5A46D]">
            Shop
          </h4>
          <ul className="space-y-2 text-sm text-[#FFFBF4]/80">
            <li><Link to="/collections/kurtis" className="hover:text-[#C5A46D]">Kurtis</Link></li>
            <li><Link to="/collections/half-sarees" className="hover:text-[#C5A46D]">Half Sarees</Link></li>
            <li><Link to="/collections/indo-western" className="hover:text-[#C5A46D]">Indo-Western</Link></li>
            <li><Link to="/new-arrivals" className="hover:text-[#C5A46D]">New Arrivals</Link></li>
            <li><Link to="/best-sellers" className="hover:text-[#C5A46D]">Best Sellers</Link></li>
            <li><Link to="/sale" className="hover:text-[#C5A46D]">Sale</Link></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="font-ui text-xs uppercase tracking-[0.18em] text-[#C5A46D]">
            Customer Care
          </h4>
          <ul className="space-y-2 text-sm text-[#FFFBF4]/80">
            <li><Link to="/contact" className="hover:text-[#C5A46D]">Contact Us</Link></li>
            <li><Link to="/faqs" className="hover:text-[#C5A46D]">FAQs</Link></li>
            <li><Link to="/size-guide" className="hover:text-[#C5A46D]">Size Guide</Link></li>
            <li><Link to="/track-order" className="hover:text-[#C5A46D]">Track Order</Link></li>
            <li><Link to="/shipping-policy" className="hover:text-[#C5A46D]">Shipping Policy</Link></li>
            <li><Link to="/refund-policy" className="hover:text-[#C5A46D]">Refund Policy</Link></li>
          </ul>
        </div>

        {/* Company & Newsletter */}
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <h4 className="font-ui text-xs uppercase tracking-[0.18em] text-[#C5A46D]">
              Company
            </h4>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#FFFBF4]/80">
              <Link to="/about" className="hover:text-[#C5A46D]">About Us</Link>
              <Link to="/wholesale" className="hover:text-[#C5A46D]">Wholesale</Link>
              <Link to="/privacy-policy" className="hover:text-[#C5A46D]">Privacy Policy</Link>
              <Link to="/cancellation-policy" className="hover:text-[#C5A46D]">Cancellation</Link>
              <Link to="/terms-of-service" className="hover:text-[#C5A46D]">Terms</Link>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="space-y-3 pt-2">
            <h4 className="font-ui text-xs uppercase tracking-[0.18em] text-[#C5A46D]">
              Join the List
            </h4>
            <div className="flex border border-[#C5A46D]/40 bg-[#641C34]/40">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full bg-transparent px-3.5 py-2.5 text-sm text-[#FFFBF4] placeholder:text-[#FFFBF4]/50 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 bg-[#C5A46D] text-[#241A17] font-ui text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#FFFBF4] transition-colors"
              >
                Join
              </button>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#FFFBF4]/70 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="accent-[#C5A46D]"
              />
              <span>I agree to receive collection updates from Kalakruti.</span>
            </label>
          </form>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#C5A46D]/20 px-6 md:px-12 py-5 max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFFBF4]/65">
        <p>
          © {new Date().getFullYear()} {BRAND_INFO.legalName}. All rights reserved.
        </p>
        <button
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 font-ui uppercase tracking-[0.14em] text-[#C5A46D] hover:text-[#FFFBF4] transition-colors"
        >
          Back to Top <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
}
