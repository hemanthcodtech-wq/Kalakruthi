import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Mail, Phone, MapPin, Clock, MessageCircle, Ruler, Search } from 'lucide-react';
import { BRAND_INFO, FAQS } from '../services/catalogData';
import { useUIStore } from '../stores/uiStore';
import hero1 from '../assets/hero-1.jpg';
import hero3 from '../assets/hero-3.jpg';
import loginEditorial from '../assets/login-editorial.jpg';

export function About() {
  return (
    <>
      <Helmet>
        <title>About Us | Kalakruti</title>
      </Helmet>

      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          OUR STORY
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">
          The Art of Being You
        </h1>
        <p className="font-editorial italic text-xl text-[#641C34] mt-3">
          {BRAND_INFO.tagline}
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-14 space-y-16">
        <div className="aspect-[16/9] bg-[#EDE3D5] overflow-hidden border border-[#C5A46D]/30">
          <img
            src={hero1}
            alt="Kalakruti Campaign"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 aspect-[3/4] bg-[#EDE3D5] overflow-hidden border border-[#C5A46D]/30">
            <img
              src={loginEditorial}
              alt="Kalakruti Craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-5 text-[#241A17]/80 leading-relaxed">
            <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
              ROOTED IN CULTURE. STYLED FOR TODAY.
            </p>
            <h2 className="font-luxury text-3xl md:text-5xl text-[#241A17]">
              Contemporary Indian Fashion
            </h2>
            <p>
              Kalakruti ({BRAND_INFO.legalName}) is an Indian women&apos;s fashion brand
              celebrating everyday ethnic elegance and contemporary silhouettes. From
              breathable cotton kurtis and coordinated sets to festive half sarees and
              Indo-Western wear, every piece is curated for comfort, grace, and authenticity.
            </p>
            <p>
              Operating online across India as well as through retail touchpoints in
              Telangana—including {BRAND_INFO.locations.join(', ')}—Kalakruti brings
              together cultural heritage and modern styling for today&apos;s woman.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Cultural Authenticity',
              desc: 'Silhouettes inspired by timeless Indian textiles, zari borders, and artisanal prints.',
            },
            {
              title: 'Everyday Comfort',
              desc: 'Breathable pure cottons, cambric, mulmul, and silk blends suited for Indian weather.',
            },
            {
              title: 'Contemporary Fit',
              desc: 'Thoughtful tailoring designed for young professionals, students, and festive occasions.',
            },
          ].map((val) => (
            <div key={val.title} className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-2">
              <h3 className="font-luxury text-2xl text-[#641C34]">{val.title}</h3>
              <p className="text-xs text-[#241A17]/75 leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link
            to="/collections"
            className="inline-block px-8 py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
          >
            Explore Collections
          </Link>
        </div>
      </div>
    </>
  );
}

export function SizeGuide() {
  const [unit, setUnit] = useState('in');
  const rows = [
    { size: 'XS', bust: [32, 81], waist: [26, 66], hip: [35, 89], length: [42, 107] },
    { size: 'S', bust: [34, 86], waist: [28, 71], hip: [37, 94], length: [43, 109] },
    { size: 'M', bust: [36, 91], waist: [30, 76], hip: [39, 99], length: [44, 112] },
    { size: 'L', bust: [38, 97], waist: [32, 81], hip: [41, 104], length: [45, 114] },
    { size: 'XL', bust: [40, 102], waist: [34, 86], hip: [43, 109], length: [46, 117] },
    { size: 'XXL', bust: [42, 107], waist: [36, 91], hip: [45, 114], length: [46, 117] },
  ];

  return (
    <>
      <Helmet>
        <title>Size Guide | Kalakruti</title>
      </Helmet>

      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          FIT &amp; MEASUREMENTS
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">Size Guide</h1>
        <p className="text-sm text-[#241A17]/75 max-w-xl mx-auto mt-3">
          Find your ideal Kalakruti fit. All measurements are garment-ready body guidelines.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-14 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-ui uppercase tracking-[0.14em] text-[#641C34]">
            <Ruler className="w-4 h-4" />
            <span>Standard Women&apos;s Sizing</span>
          </div>
          <div className="inline-flex border border-[#C5A46D]/50 bg-[#FFFBF4]">
            <button
              onClick={() => setUnit('in')}
              className={`px-5 py-2 text-xs font-ui uppercase tracking-[0.14em] transition-colors ${
                unit === 'in' ? 'bg-[#641C34] text-[#FFFBF4]' : 'hover:bg-[#EDE3D5]/50'
              }`}
            >
              Inches
            </button>
            <button
              onClick={() => setUnit('cm')}
              className={`px-5 py-2 text-xs font-ui uppercase tracking-[0.14em] transition-colors ${
                unit === 'cm' ? 'bg-[#641C34] text-[#FFFBF4]' : 'hover:bg-[#EDE3D5]/50'
              }`}
            >
              CM
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#C5A46D]/35 bg-[#FFFBF4]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.15em]">
              <tr>
                <th className="p-4">Size</th>
                <th className="p-4">Bust ({unit})</th>
                <th className="p-4">Waist ({unit})</th>
                <th className="p-4">Hip ({unit})</th>
                <th className="p-4">Length ({unit})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D5]">
              {rows.map((r) => (
                <tr key={r.size} className="hover:bg-[#EDE3D5]/35 transition-colors">
                  <td className="p-4 font-luxury text-lg font-semibold text-[#641C34]">{r.size}</td>
                  <td className="p-4">{unit === 'in' ? r.bust[0] : r.bust[1]}</td>
                  <td className="p-4">{unit === 'in' ? r.waist[0] : r.waist[1]}</td>
                  <td className="p-4">{unit === 'in' ? r.hip[0] : r.hip[1]}</td>
                  <td className="p-4">{unit === 'in' ? r.length[0] : r.length[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* How to Measure */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: '1. Bust',
              desc: 'Measure around the fullest part of your chest, keeping the tape parallel to the floor.',
            },
            {
              title: '2. Waist',
              desc: 'Measure around your natural waistline—the narrowest part of your torso.',
            },
            {
              title: '3. Hip',
              desc: 'Stand with feet together and measure around the fullest part of your hips.',
            },
          ].map((tip) => (
            <div key={tip.title} className="p-6 border border-[#C5A46D]/30 bg-[#FFFBF4] space-y-2">
              <h3 className="font-luxury text-2xl text-[#641C34]">{tip.title}</h3>
              <p className="text-xs text-[#241A17]/75 leading-relaxed">{tip.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function Wholesale() {
  const addToast = useUIStore((s) => s.addToast);

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Wholesale enquiry submitted. Our team will reach out shortly.');
    e.target.reset();
  };

  return (
    <>
      <Helmet>
        <title>Wholesale | Kalakruti</title>
      </Helmet>

      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          B2B PARTNERSHIPS
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">
          Grow With Kalakruti
        </h1>
        <p className="text-sm text-[#241A17]/75 max-w-xl mx-auto mt-3">
          Connect with Kalakruti to enquire about wholesale opportunities, boutique stocking, and business collaborations.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="aspect-[16/10] bg-[#EDE3D5] overflow-hidden border border-[#C5A46D]/35">
            <img src={hero3} alt="Kalakruti Wholesale" className="w-full h-full object-cover" />
          </div>
          <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-3">
            <h2 className="font-luxury text-2xl text-[#641C34]">Why Partner With Us</h2>
            <ul className="space-y-2 text-xs text-[#241A17]/80 leading-relaxed">
              <li>✦ Curated Kurtis, Half Sarees &amp; Indo-Western collections</li>
              <li>✦ Consistent fabric quality &amp; contemporary silhouettes</li>
              <li>✦ Direct support from our Telangana wholesale team</li>
            </ul>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4 border border-[#C5A46D]/35 bg-[#FFFBF4] p-6 md:p-10">
          <h2 className="font-luxury text-3xl mb-2">Wholesale Enquiry Form</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Full Name" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            <input required placeholder="Business Name" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            <input required type="email" placeholder="Email" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            <input required placeholder="Mobile Number" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            <input placeholder="Business Location (City / State)" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            <input placeholder="Expected Order Quantity" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
          </div>
          <textarea
            rows={4}
            placeholder="Interested Product Categories & Message"
            className="w-full px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
          />
          <button
            type="submit"
            className="w-full py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
          >
            Submit Wholesale Enquiry
          </button>
        </form>
      </div>
    </>
  );
}

export function Contact() {
  const addToast = useUIStore((s) => s.addToast);

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Message sent. We will respond within 24–48 business hours.');
    e.target.reset();
  };

  return (
    <>
      <Helmet>
        <title>Contact Us | Kalakruti</title>
      </Helmet>

      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          CUSTOMER CARE
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">
          We&apos;re Here for You
        </h1>
        <p className="text-sm text-[#241A17]/75 max-w-xl mx-auto mt-3">
          Questions about sizing, styling, or your order? Our dedicated team is happy to assist.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 md:p-8 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-5">
              <h2 className="font-luxury text-3xl text-[#641C34]">Direct Assistance</h2>
              <div className="space-y-4 text-sm text-[#241A17]/80">
                <p className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#641C34] mt-1 shrink-0" />
                  <span>{BRAND_INFO.email}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#641C34] mt-1 shrink-0" />
                  <span>{BRAND_INFO.phones.join(' / ')}</span>
                </p>
                <p className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#641C34] mt-1 shrink-0" />
                  <span>{BRAND_INFO.address}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#641C34] mt-1 shrink-0" />
                  <span>{BRAND_INFO.supportHours}</span>
                </p>
              </div>
              <a
                href={`https://wa.me/${BRAND_INFO.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 w-full py-3.5 border border-[#641C34] text-[#641C34] font-ui text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:bg-[#641C34] hover:text-[#FFFBF4] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 space-y-4 border border-[#C5A46D]/35 bg-[#FFFBF4] p-6 md:p-10"
          >
            <h2 className="font-luxury text-3xl mb-2">Send Us a Message</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input required placeholder="Full Name" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
              <input required type="email" placeholder="Email Address" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
              <input placeholder="Phone Number" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
              <input placeholder="Order Number (Optional)" className="px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            </div>
            <select className="w-full px-4 py-3 border border-[#C5A46D]/40 bg-[#FFFBF4] text-sm focus:outline-none focus:border-[#641C34]">
              <option>Product Information</option>
              <option>Size Assistance</option>
              <option>Order Enquiry</option>
              <option>Shipping</option>
              <option>Returns &amp; Exchanges</option>
              <option>Wholesale</option>
              <option>Other</option>
            </select>
            <textarea required rows={4} placeholder="Your Message" className="w-full px-4 py-3 border border-[#C5A46D]/40 bg-transparent text-sm focus:outline-none focus:border-[#641C34]" />
            <button
              type="submit"
              className="w-full py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
            >
              Send Message
            </button>
          </form>
        </div>

        {/* Store Locations & Google Map */}
        <div className="space-y-8 pt-6 border-t border-[#EDE3D5]">
          <div className="text-center space-y-2">
            <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
              VISIT OUR BOUTIQUES
            </p>
            <h2 className="font-luxury text-3xl md:text-5xl text-[#241A17]">
              Kalakruti Store Locations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                city: 'Godavarikhani',
                detail: 'Kalakruti Ladies Wear, Ramagundam, Telangana 505209',
              },
              {
                city: 'Chikkadpally, Hyderabad',
                detail: 'Retail & Ethnic Fashion Touchpoint, Hyderabad, Telangana',
              },
              {
                city: 'Mancherial',
                detail: 'Kalakruti Retail & Wholesale Location, Telangana',
              },
            ].map((loc) => (
              <div key={loc.city} className="p-6 border border-[#C5A46D]/30 bg-[#FFFBF4] space-y-2">
                <h3 className="font-luxury text-2xl text-[#641C34]">{loc.city}</h3>
                <p className="text-xs text-[#241A17]/75 leading-relaxed">{loc.detail}</p>
              </div>
            ))}
          </div>

          <div className="border border-[#C5A46D]/40 bg-[#EDE3D5] overflow-hidden h-[360px] md:h-[420px]">
            <iframe
              title="Kalakruti Store Location Map"
              src="https://maps.google.com/maps?q=Kalakruti%20Ladies%20Wear%20Godavarikhani%20Ramagundam%20Telangana&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </>
  );
}

export function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const categories = ['All', ...new Set(FAQS.map((f) => f.category))];
  const filtered = FAQS.filter((f) => {
    const matchCat = category === 'All' || f.category === category;
    const matchSearch =
      !search.trim() ||
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <>
      <Helmet>
        <title>FAQs | Kalakruti</title>
      </Helmet>

      <div className="bg-[#EDE3D5]/45 textile-bg border-b border-[#C5A46D]/25 py-14 px-6 text-center">
        <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D] mb-2">
          HELP CENTRE
        </p>
        <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-[#241A17]/75 max-w-xl mx-auto mt-3">
          Everything you need to know about our fabrics, sizing, orders, shipping, and exchanges.
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-14 space-y-8">
        <div className="relative border border-[#C5A46D]/45 bg-[#FFFBF4]">
          <Search className="w-4 h-4 text-[#641C34] absolute left-4 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-11 pr-4 py-3 bg-transparent text-sm focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setOpenIdx(0);
              }}
              className={`px-4 py-2 font-ui text-xs uppercase tracking-[0.14em] border transition-colors ${
                category === cat
                  ? 'bg-[#641C34] text-[#FFFBF4] border-[#641C34]'
                  : 'border-[#C5A46D]/40 hover:border-[#641C34]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#EDE3D5] border-y border-[#C5A46D]/35">
          {filtered.map((item, idx) => (
            <div key={item.q} className="py-5">
              <button
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full flex items-center justify-between text-left gap-4"
              >
                <div>
                  <span className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#C5A46D] block mb-1">
                    {item.category}
                  </span>
                  <span className="font-luxury text-xl md:text-2xl text-[#241A17]">
                    {item.q}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#641C34] shrink-0 transition-transform duration-300 ${
                    openIdx === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openIdx === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="text-sm text-[#241A17]/75 leading-relaxed pt-3">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
