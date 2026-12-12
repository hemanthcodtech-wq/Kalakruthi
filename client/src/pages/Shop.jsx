import { useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { fetchProducts } from '../services/products';
import { COLLECTIONS } from '../services/catalogData';
import ProductCard from '../components/products/ProductCard';

export default function Shop({ forcedCollection = '' }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCollection = forcedCollection || slug || '';
  const sort = searchParams.get('sort') || 'featured';
  const size = searchParams.get('size') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const query = searchParams.get('q') || '';

  const collectionMeta = COLLECTIONS.find((c) => c.slug === activeCollection);

  const pageTitle = useMemo(() => {
    if (activeCollection === 'new-arrivals') return 'New Arrivals';
    if (activeCollection === 'best-sellers') return 'Best Sellers';
    if (activeCollection === 'sale') return 'The Sale Edit';
    if (collectionMeta) return collectionMeta.name;
    if (query) return `Search: "${query}"`;
    return 'Shop All';
  }, [activeCollection, collectionMeta, query]);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', activeCollection, sort, size, maxPrice, query],
    queryFn: () =>
      fetchProducts({
        collection: activeCollection,
        sort,
        size,
        maxPrice,
        query,
      }),
  });

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle} | Kalakruti</title>
      </Helmet>

      <div className="max-w-[1440px] mx-auto px-5 md:px-12 py-10 md:py-14">
        {/* Breadcrumb */}
        <nav className="font-ui text-[11px] uppercase tracking-[0.16em] text-[#241A17]/60 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#641C34]">Home</Link>
          <span>/</span>
          <span className="text-[#241A17]">{pageTitle}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#EDE3D5] mb-8">
          <div>
            <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17]">
              {pageTitle}
            </h1>
            {collectionMeta?.description && (
              <p className="text-sm text-[#241A17]/75 mt-2 max-w-2xl">
                {collectionMeta.description}
              </p>
            )}
          </div>
          <p className="font-ui text-xs uppercase tracking-[0.14em] text-[#241A17]/60">
            {products.length} {products.length === 1 ? 'Piece' : 'Pieces'}
          </p>
        </div>

        {/* Filters & Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-ui text-xs uppercase tracking-[0.14em] text-[#241A17]/70 inline-flex items-center gap-1.5 mr-2">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
            </span>
            {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
              <button
                key={s}
                onClick={() => updateParam('size', size === s ? '' : s)}
                className={`px-3 py-1.5 text-xs font-ui border transition-colors ${
                  size === s
                    ? 'bg-[#641C34] text-[#FFFBF4] border-[#641C34]'
                    : 'border-[#C5A46D]/40 hover:border-[#641C34]'
                }`}
              >
                {s}
              </button>
            ))}
            {(size || maxPrice || query) && (
              <button
                onClick={() => setSearchParams({})}
                className="px-3 py-1.5 text-xs font-ui text-[#641C34] inline-flex items-center gap-1 underline underline-offset-4"
              >
                Clear <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2 border border-[#C5A46D]/40 bg-[#FFFBF4] font-ui text-xs uppercase tracking-[0.12em] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="best-selling">Best Selling</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="alpha">Alphabetical</option>
          </select>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[#EDE3D5] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="font-luxury text-3xl">No matching pieces found</p>
            <p className="text-sm text-[#241A17]/65">
              Try adjusting your filters or explore our full collection.
            </p>
            <Link
              to="/shop"
              className="inline-block px-6 py-3 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em]"
            >
              View All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
