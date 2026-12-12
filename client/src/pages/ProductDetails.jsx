import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { Heart, Ruler, ChevronDown } from 'lucide-react';
import { fetchProductBySlug, fetchProducts, formatINR, getDiscountPercent } from '../services/products';
import { useCartStore } from '../stores/cartStore';
import { useWishlistStore } from '../stores/wishlistStore';
import { useUIStore } from '../stores/uiStore';
import ProductCard from '../components/products/ProductCard';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug),
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(),
  });

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [openAccordion, setOpenAccordion] = useState('details');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || '');
      setSelectedColor(product.colors?.[0]?.name || '');
      setActiveImage(0);
    }
  }, [product]);

  const addItem = useCartStore((s) => s.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();
  const { openCart, addToast } = useUIStore();

  if (isLoading) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 md:px-12 py-16">
        <div className="aspect-[16/9] bg-[#EDE3D5] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-luxury text-4xl">Product Not Found</h1>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const activeColorObj = product?.colors?.find((c) => c.name === selectedColor);
  const availableSizes = (() => {
    if (activeColorObj?.sizePricesMap && Object.keys(activeColorObj.sizePricesMap).length > 0) {
      return Object.keys(activeColorObj.sizePricesMap);
    }
    if (activeColorObj?.sizes) {
      return String(activeColorObj.sizes)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return product?.sizes || [];
  })();
  const rawVariantPrice =
    activeColorObj?.sizePricesMap?.[selectedSize] ||
    (activeColorObj?.price ? Number(activeColorObj.price) : null);

  const saleRatio =
    product?.originalPrice && product.originalPrice > product.price
      ? product.price / product.originalPrice
      : 1;

  const activePrice = rawVariantPrice
    ? Math.round(rawVariantPrice * saleRatio)
    : product?.price;

  const activeOriginalPrice = rawVariantPrice && saleRatio < 1
    ? rawVariantPrice
    : product?.originalPrice;

  const discount = product ? getDiscountPercent(activePrice, activeOriginalPrice) : 0;
  const wishlisted = isInWishlist(product.id);
  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 4);

  const handleAddToBag = () => {
    addItem(
      { ...product, price: activePrice, originalPrice: activeOriginalPrice },
      { size: selectedSize, color: selectedColor }
    );
    addToast(`${product.name} added to bag`);
    openCart();
  };

  const handleBuyNow = () => {
    addItem(
      { ...product, price: activePrice, originalPrice: activeOriginalPrice },
      { size: selectedSize, color: selectedColor }
    );
    navigate('/checkout');
  };

  const accordions = [
    {
      id: 'details',
      title: 'Product Details & Fabric',
      content: `${product.description} Fabric: ${product.fabric}. Occasion: ${product.occasion}. Pattern: ${product.pattern}.`,
    },
    {
      id: 'care',
      title: 'Wash Care',
      content: product.care,
    },
    {
      id: 'shipping',
      title: 'Shipping & Exchange Policy',
      content:
        'Free shipping across India on orders above ₹1,500. Orders are processed within 2–5 business days and delivered in 3–7 business days. Size exchanges are permitted within 7 days of delivery for unused items with original tags intact.',
    },
  ];

  return (
    <>
      <Helmet>
        <title>{product.name} | Kalakruti</title>
        <meta name="description" content={product.description} />
      </Helmet>

      <div className="max-w-[1440px] mx-auto px-5 md:px-12 py-8 md:py-14">
        {/* Breadcrumb */}
        <nav className="font-ui text-[11px] uppercase tracking-[0.16em] text-[#241A17]/60 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#641C34]">Home</Link>
          <span>/</span>
          <Link to={`/collections/${product.collection}`} className="hover:text-[#641C34]">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#241A17] truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
            <div className="flex md:flex-col gap-3 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 aspect-[3/4] shrink-0 overflow-hidden border ${
                    activeImage === idx ? 'border-[#641C34]' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="flex-1 aspect-[3/4] bg-[#EDE3D5] overflow-hidden">
              <img
                src={product.images[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Sticky Product Info */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start space-y-6">
            <div>
              <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#C5A46D] mb-1.5">
                {product.category}
              </p>
              <h1 className="font-luxury text-3xl md:text-5xl text-[#241A17] leading-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-3 mt-3">
                <span className="font-ui text-xl font-medium">
                  {formatINR(activePrice)}
                </span>
                {activeOriginalPrice && activeOriginalPrice > activePrice && (
                  <span className="font-ui text-sm text-[#241A17]/45 line-through">
                    {formatINR(activeOriginalPrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="font-ui text-xs text-[#641C34] font-medium">
                    Save {discount}%
                  </span>
                )}
              </div>
              <p className="text-xs text-[#241A17]/60 mt-1">
                Inclusive of all taxes · Free shipping above ₹1,500
              </p>
            </div>

            {/* Colour */}
            {product.colors?.length > 0 && (
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.14em] mb-2">
                  Colour: <span className="text-[#241A17]/70">{selectedColor}</span>
                </p>
                <div className="flex gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => {
                        setSelectedColor(c.name);
                        if (c.image) {
                          const idx = product.images.indexOf(c.image);
                          if (idx >= 0) setActiveImage(idx);
                        }
                      }}
                      title={c.name}
                      className={`h-7 w-7 rounded-full border-2 ${
                        selectedColor === c.name
                          ? 'border-[#641C34] scale-110'
                          : 'border-[#C5A46D]/40'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="font-ui text-xs uppercase tracking-[0.14em]">
                  Select Size
                </p>
                <Link
                  to="/size-guide"
                  className="font-ui text-xs text-[#641C34] inline-flex items-center gap-1 underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </Link>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {availableSizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-12 py-2.5 px-3.5 text-xs font-ui border transition-colors ${
                      selectedSize === s
                        ? 'bg-[#641C34] text-[#FFFBF4] border-[#641C34]'
                        : 'border-[#C5A46D]/40 hover:border-[#641C34]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <button
                  onClick={handleAddToBag}
                  className="flex-1 py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
                >
                  Add to Bag
                </button>
                <button
                  onClick={() => {
                    toggleItem(product);
                    addToast(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                  }}
                  aria-label="Wishlist"
                  className="px-4 border border-[#C5A46D]/50 hover:border-[#641C34] flex items-center justify-center"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      wishlisted ? 'fill-[#641C34] text-[#641C34]' : ''
                    }`}
                  />
                </button>
              </div>
              <button
                onClick={handleBuyNow}
                className="w-full py-4 border border-[#641C34] text-[#641C34] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#641C34]/5 transition-colors"
              >
                Buy Now
              </button>
            </div>

            {/* Accordions */}
            <div className="border-t border-[#EDE3D5] pt-4 divide-y divide-[#EDE3D5]">
              {accordions.map((acc) => (
                <div key={acc.id} className="py-3.5">
                  <button
                    onClick={() =>
                      setOpenAccordion(openAccordion === acc.id ? '' : acc.id)
                    }
                    className="w-full flex items-center justify-between font-ui text-xs uppercase tracking-[0.15em]"
                  >
                    <span>{acc.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        openAccordion === acc.id ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === acc.id && (
                    <p className="text-sm text-[#241A17]/75 leading-relaxed pt-3">
                      {acc.content}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* You May Also Like */}
        <section className="mt-20 pt-14 border-t border-[#EDE3D5]">
          <h2 className="font-luxury text-3xl md:text-4xl mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
