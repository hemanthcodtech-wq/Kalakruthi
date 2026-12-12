import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Navigation } from 'swiper/modules';
import { ArrowRight, ShieldCheck, Truck, Headphones, MapPin, Plus } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-fade';

import { COLLECTIONS } from '../services/catalogData';
import { fetchCollections } from '../services/collections';
import { fetchProducts, formatINR } from '../services/products';
import ProductCard from '../components/products/ProductCard';
import { useCartStore } from '../stores/cartStore';
import { useUIStore } from '../stores/uiStore';
import hero1 from '../assets/hero-1.jpg';
import hero2 from '../assets/hero-2.jpg';
import hero3 from '../assets/hero-3.jpg';
import lookbook1 from '../assets/lookbook-1.jpg';
import loginEditorial from '../assets/login-editorial.jpg';

const HERO_SLIDES = [
  {
    eyebrow: 'THE ART OF EVERYDAY ELEGANCE',
    title: 'Tradition,\nReimagined.',
    description:
      'Discover contemporary silhouettes inspired by the timeless beauty of Indian fashion.',
    primaryCta: { label: 'Explore Collection', to: '/shop' },
    secondaryCta: { label: 'Shop New Arrivals', to: '/new-arrivals' },
    image: hero1,
  },
  {
    eyebrow: 'FESTIVE & HERITAGE EDIT',
    title: 'Grace in\nEvery Detail',
    description:
      'Discover elegant ethnic silhouettes designed for memorable moments.',
    primaryCta: { label: 'Explore Half Sarees', to: '/collections/half-sarees' },
    image: hero2,
  },
  {
    eyebrow: 'CONTEMPORARY FUSION',
    title: 'Modern Roots.\nTimeless Style.',
    description:
      'Discover fashion that celebrates the beauty of tradition and contemporary expression.',
    primaryCta: { label: 'Shop Indo-Western', to: '/collections/indo-western' },
    image: hero3,
  },
];

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [hotspotOpen, setHotspotOpen] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { openCart, addToast, setCursorText } = useUIStore();

  const { data: liveCollections = COLLECTIONS } = useQuery({
    queryKey: ['collections'],
    queryFn: fetchCollections,
  });

  const { data: liveProducts = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(),
  });

  const { data: liveBanners = [] } = useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiBase}/api/banners`);
      if (!res.ok) return [];
      const rows = await res.json();
      return Array.isArray(rows)
        ? rows
            .filter((b) => b.active !== false)
            .map((b) => ({
              eyebrow: b.subtitle || 'KALAKRUTI',
              title: b.title,
              description: b.description || '',
              primaryCta: { label: b.button_text || 'Explore Collection', to: b.redirect_url || '/shop' },
              image: b.desktop_image,
              mobileImage: b.mobile_image || b.desktop_image,
            }))
        : [];
    },
  });

  const activeHeroSlides = liveBanners.length > 0 ? liveBanners : HERO_SLIDES;

  const newArrivals = liveProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = liveProducts.filter((p) => p.isBestSeller);
  const lookbookProduct = liveProducts[0];

  const budgetBuckets = [
    { label: 'Under ₹999', max: 999 },
    { label: 'Under ₹1,499', max: 1499 },
    { label: 'Under ₹1,999', max: 1999 },
  ].filter((b) => liveProducts.some((p) => p.price <= b.max));

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterConsent) {
      addToast('Please enter your email and accept marketing updates.', 'error');
      return;
    }
    addToast('Welcome to the Kalakruti story.');
    setNewsletterEmail('');
    setNewsletterConsent(false);
  };

  return (
    <>
      <Helmet>
        <title>Kalakruti | Women&apos;s Kurtis, Half Sarees &amp; Indo-Western Fashion</title>
        <meta
          name="description"
          content="Discover women's ethnic and contemporary fashion at Kalakruti. Explore Kurtis, Half Sarees, Indo-Western styles, new arrivals and best-selling collections."
        />
      </Helmet>

      {/* Section 1 — Cinematic Fashion Hero */}
      <section className="relative h-[46vh] min-h-[320px] sm:h-[56vh] md:h-[88vh] md:min-h-[580px] -mt-16 md:-mt-20 overflow-hidden bg-[#241A17]">
        <Swiper
          modules={[Autoplay, EffectFade, Navigation]}
          effect="fade"
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          loop
          onSlideChange={(swiper) => setActiveSlide(swiper.realIndex)}
          className="h-full w-full"
        >
          {activeHeroSlides.map((slide, idx) => (
            <SwiperSlide key={idx} className="relative h-full w-full">
              <picture>
                <source media="(max-width: 767px)" srcSet={slide.mobileImage || slide.image} />
                <img
                  src={slide.image}
                  alt={slide.title.replace('\n', ' ')}
                  className="h-full w-full object-contain md:object-cover object-center md:object-top md:scale-105 transition-transform duration-[6000ms]"
                />
              </picture>
              <div className="absolute inset-0 bg-gradient-to-r from-[#241A17]/75 via-[#241A17]/35 to-transparent" />

              <div className="absolute inset-0 max-w-[1440px] mx-auto px-5 md:px-12 flex flex-col justify-end pb-10 md:pb-24">
                <p className="font-ui text-[10px] md:text-[11px] uppercase tracking-[0.26em] text-[#C5A46D] mb-2 md:mb-4">
                  {slide.eyebrow}
                </p>
                <h1 className="font-luxury text-3xl sm:text-5xl md:text-7xl lg:text-8xl text-[#FFFBF4] whitespace-pre-line leading-[0.98] mb-3 md:mb-5">
                  {slide.title}
                </h1>
                <p className="text-sm md:text-base text-[#FFFBF4]/85 max-w-md mb-8 leading-relaxed">
                  {slide.description}
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    to={slide.primaryCta.to}
                    className="px-7 py-3.5 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors inline-flex items-center gap-2"
                  >
                    {slide.primaryCta.label} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {slide.secondaryCta && (
                    <Link
                      to={slide.secondaryCta.to}
                      className="px-7 py-3.5 border border-[#FFFBF4]/70 text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#FFFBF4] hover:text-[#241A17] transition-colors"
                    >
                      {slide.secondaryCta.label}
                    </Link>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Slide Indicator */}
        <div className="absolute bottom-8 right-6 md:right-12 z-10 flex items-center gap-3 text-[#FFFBF4]">
          <span className="font-ui text-xs tracking-[0.2em]">
            0{activeSlide + 1} / 0{activeHeroSlides.length}
          </span>
          <div className="w-16 h-[1px] bg-[#FFFBF4]/30">
            <div
              className="h-full bg-[#C5A46D] transition-all duration-500"
              style={{ width: `${((activeSlide + 1) / activeHeroSlides.length) * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Section 2 — Luxury Brand Marquee */}
      <section className="border-y border-[#C5A46D]/30 bg-[#FFFBF4] py-4 overflow-hidden">
        <div className="animate-marquee">
          {[...Array(4)].map((_, i) => (
            <span
              key={i}
              className="font-luxury text-lg md:text-xl tracking-[0.22em] text-[#641C34] uppercase mx-6 whitespace-nowrap"
            >
              TRADITION REIMAGINED ✦ EVERYDAY ELEGANCE ✦ CONTEMPORARY INDIAN FASHION ✦ KALAKRUTI
            </span>
          ))}
        </div>
      </section>

      {/* Section 3 — Shop by Collection */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-2">
              Curated Categories
            </p>
            <h2 className="font-luxury text-4xl md:text-5xl text-[#241A17]">
              Discover Your Style
            </h2>
          </div>
          <Link
            to="/collections"
            className="font-ui text-xs uppercase tracking-[0.16em] text-[#641C34] hover:text-[#481323] inline-flex items-center gap-2 border-b border-[#641C34]/40 pb-1"
          >
            View All Collections <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {liveCollections.slice(0, 3).map((col, idx) => (
            <Link
              key={col.slug}
              to={`/collections/${col.slug}`}
              onMouseEnter={() => setCursorText('SHOP')}
              onMouseLeave={() => setCursorText('')}
              className={`group relative overflow-hidden bg-[#EDE3D5] ${
                idx === 0
                  ? 'md:col-span-6 aspect-[4/5]'
                  : 'md:col-span-3 aspect-[3/4] md:aspect-auto'
              }`}
            >
              <img
                src={col.image}
                alt={col.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#241A17]/80 via-[#241A17]/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#FFFBF4]">
                <h3 className="font-luxury text-3xl mb-1">{col.name}</h3>
                <p className="text-xs text-[#FFFBF4]/80 mb-3 line-clamp-1">
                  {col.subtitle}
                </p>
                <span className="font-ui text-[11px] uppercase tracking-[0.16em] text-[#C5A46D] inline-flex items-center gap-1.5 group-hover:gap-3 transition-all">
                  Shop Collection <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 4 — New Arrivals */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 border-t border-[#EDE3D5]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-2">
              THE LATEST EDIT
            </p>
            <h2 className="font-luxury text-4xl md:text-5xl text-[#241A17]">
              New Season. New Expressions.
            </h2>
          </div>
          <Link
            to="/new-arrivals"
            className="font-ui text-xs uppercase tracking-[0.16em] text-[#641C34] inline-flex items-center gap-2 border-b border-[#641C34]/40 pb-1"
          >
            Shop New Arrivals <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Section 5 — The Kalakruti Edit */}
      <section className="bg-[#EDE3D5]/55 textile-bg py-20 my-8">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div
            className="lg:col-span-6 aspect-[4/5] overflow-hidden bg-[#EDE3D5]"
            onMouseEnter={() => setCursorText('EXPLORE')}
            onMouseLeave={() => setCursorText('')}
          >
            <img
              src={loginEditorial}
              alt="The Kalakruti Edit"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 lg:pl-10 space-y-6">
            <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
              THE KALAKRUTI EDIT
            </p>
            <h2 className="font-luxury text-4xl md:text-6xl text-[#241A17] leading-[1.05]">
              Rooted in Culture.
              <br />
              Styled for Today.
            </h2>
            <p className="text-base text-[#241A17]/75 leading-relaxed max-w-lg">
              Explore silhouettes that bring traditional Indian aesthetics together with
              contemporary style. Discover pieces that express your individuality, from
              everyday dressing to memorable occasions.
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
            >
              Discover Kalakruti <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6 — Best Sellers */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-2">
              CUSTOMER FAVOURITES
            </p>
            <h2 className="font-luxury text-4xl md:text-5xl text-[#241A17]">
              Loved by You
            </h2>
          </div>
          <Link
            to="/best-sellers"
            className="font-ui text-xs uppercase tracking-[0.16em] text-[#641C34] inline-flex items-center gap-2 border-b border-[#641C34]/40 pb-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <Swiper
          spaceBetween={20}
          slidesPerView={1.3}
          breakpoints={{
            640: { slidesPerView: 2.2 },
            1024: { slidesPerView: 4 },
          }}
          onMouseEnter={() => setCursorText('DRAG')}
          onMouseLeave={() => setCursorText('')}
        >
          {bestSellers.map((product) => (
            <SwiperSlide key={product.id}>
              <ProductCard product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Section 7 — Half Saree Campaign */}
      <section className="bg-[#641C34] text-[#FFFBF4] py-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
              HALF SAREE COLLECTION
            </p>
            <h2 className="font-luxury text-4xl md:text-6xl leading-[1.05]">
              Celebrate Tradition in Every Drape
            </h2>
            <p className="text-[#FFFBF4]/80 leading-relaxed">
              Discover the elegance of traditional silhouettes through Kalakruti&apos;s
              Half Saree collection—crafted with luminous borders and timeless poise.
            </p>
            <Link
              to="/collections/half-sarees"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#C5A46D] text-[#241A17] font-ui text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FFFBF4] transition-colors"
            >
              Explore Half Sarees <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-7 aspect-[16/10] overflow-hidden bg-[#481323]">
            <img
              src={hero2}
              alt="Half Saree Collection"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 8 & 9 — Shop the Look */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-2">
            INTERACTIVE LOOKBOOK
          </p>
          <h2 className="font-luxury text-4xl md:text-5xl text-[#241A17]">
            Shop the Look
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative aspect-[4/5] bg-[#EDE3D5] overflow-hidden">
            <img
              src={lookbook1}
              alt={lookbookProduct?.name || 'Kalakruti Lookbook'}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => setHotspotOpen(!hotspotOpen)}
              aria-label="Toggle product hotspot"
              className="absolute top-[42%] left-[48%] h-9 w-9 rounded-full bg-[#FFFBF4] text-[#641C34] shadow-lg flex items-center justify-center border border-[#C5A46D] hover:scale-110 transition-transform"
            >
              <Plus className={`w-4 h-4 transition-transform ${hotspotOpen ? 'rotate-45' : ''}`} />
            </button>
          </div>

          <div className="lg:col-span-5">
            {hotspotOpen && lookbookProduct && (
              <div className="p-6 md:p-8 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-5">
                <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">
                  FEATURED IN THIS LOOK
                </p>
                <div className="flex gap-4">
                  <img
                    src={lookbookProduct.images[0]}
                    alt={lookbookProduct.name}
                    className="w-24 h-32 object-cover bg-[#EDE3D5]"
                  />
                  <div className="space-y-1.5">
                    <h3 className="font-luxury text-2xl">{lookbookProduct.name}</h3>
                    <p className="font-ui text-sm font-medium">
                      {formatINR(lookbookProduct.price)}
                    </p>
                    <p className="text-xs text-[#241A17]/65">
                      Sizes: {lookbookProduct.sizes.join(', ')}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    to={`/products/${lookbookProduct.slug}`}
                    className="py-3 border border-[#641C34] text-[#641C34] text-center font-ui text-xs uppercase tracking-[0.14em]"
                  >
                    View Product
                  </Link>
                  <button
                    onClick={() => {
                      addItem(lookbookProduct);
                      addToast(`${lookbookProduct.name} added to bag`);
                      openCart();
                    }}
                    className="py-3 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.14em]"
                  >
                    Quick Add
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 10 — Fashion Under a Budget */}
      {budgetBuckets.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 md:px-12 pb-16">
          <h2 className="font-luxury text-3xl md:text-4xl text-center mb-8">
            Curated by Price
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {budgetBuckets.map((bucket) => (
              <Link
                key={bucket.max}
                to={`/shop?maxPrice=${bucket.max}`}
                className="py-8 px-6 border border-[#C5A46D]/40 text-center hover:bg-[#641C34] hover:text-[#FFFBF4] transition-colors group"
              >
                <p className="font-luxury text-3xl mb-1">{bucket.label}</p>
                <span className="font-ui text-[10px] uppercase tracking-[0.18em] text-[#C5A46D] group-hover:text-[#FFFBF4]">
                  Explore Edit →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 11 — The Kalakruti Experience */}
      <section className="border-y border-[#EDE3D5] bg-[#FFFBF4] py-14">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center gap-3">
            <Truck className="w-6 h-6 text-[#641C34] stroke-[1.5]" />
            <h4 className="font-luxury text-xl">Free Shipping</h4>
            <p className="text-xs text-[#241A17]/70">
              Complimentary shipping across India on orders above ₹1,500.
            </p>
          </div>
          <div className="flex flex-col items-center text-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#641C34] stroke-[1.5]" />
            <h4 className="font-luxury text-xl">Secure Checkout</h4>
            <p className="text-xs text-[#241A17]/70">
              Protected payments powered by trusted checkout infrastructure.
            </p>
          </div>
          <div className="flex flex-col items-center text-center gap-3">
            <Headphones className="w-6 h-6 text-[#641C34] stroke-[1.5]" />
            <h4 className="font-luxury text-xl">Customer Assistance</h4>
            <p className="text-xs text-[#241A17]/70">
              Dedicated support Monday–Saturday for sizing and order queries.
            </p>
          </div>
          <div className="flex flex-col items-center text-center gap-3">
            <MapPin className="w-6 h-6 text-[#641C34] stroke-[1.5]" />
            <h4 className="font-luxury text-xl">Order Tracking</h4>
            <p className="text-xs text-[#241A17]/70">
              Track your order milestones from dispatch to doorstep delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Section 12 — Newsletter */}
      <section className="bg-[#641C34] text-[#FFFBF4] py-20 px-6">
        <div className="max-w-2xl mx-auto text-center space-y-5">
          <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
            THE KALAKRUTI JOURNAL
          </p>
          <h2 className="font-luxury text-4xl md:text-5xl">
            Be Part of the Kalakruti Story
          </h2>
          <p className="text-sm text-[#FFFBF4]/80">
            Discover new collections, fashion inspiration and exclusive updates from Kalakruti.
          </p>
          <form onSubmit={handleNewsletter} className="pt-4 space-y-3 max-w-md mx-auto">
            <div className="flex border border-[#C5A46D]/50 bg-[#481323]/60">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-4 py-3 bg-transparent text-sm text-[#FFFBF4] placeholder:text-[#FFFBF4]/50 focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 bg-[#C5A46D] text-[#241A17] font-ui text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#FFFBF4] transition-colors shrink-0"
              >
                Join the List
              </button>
            </div>
            <label className="flex items-center justify-center gap-2 text-xs text-[#FFFBF4]/75 cursor-pointer">
              <input
                type="checkbox"
                checked={newsletterConsent}
                onChange={(e) => setNewsletterConsent(e.target.checked)}
                className="accent-[#C5A46D]"
              />
              <span>I consent to receive marketing updates from Kalakruti.</span>
            </label>
          </form>
        </div>
      </section>
    </>
  );
}
