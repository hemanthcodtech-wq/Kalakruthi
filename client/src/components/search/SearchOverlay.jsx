import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { fetchProducts, formatINR } from '../../services/products';

const POPULAR_SEARCHES = ['Kurtis', 'Half Sarees', 'Indo-Western', 'Cotton', 'Festive'];

export default function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useUIStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length > 1) {
        const res = await fetchProducts({ query: query.trim() });
        setResults(res.slice(0, 6));
      } else {
        setResults([]);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    closeSearch();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#FFFBF4]/98 backdrop-blur-md overflow-y-auto"
        >
          <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between mb-8">
              <span className="font-ui text-xs uppercase tracking-[0.2em] text-[#C5A46D]">
                Search Kalakruti
              </span>
              <button onClick={closeSearch} aria-label="Close search" className="p-2">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="relative border-b border-[#641C34]/40 pb-3 mb-8">
              <Search className="w-5 h-5 text-[#641C34] absolute left-0 top-2.5" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search kurtis, half sarees, fabrics, occasions..."
                className="w-full pl-9 pr-10 py-1.5 bg-transparent font-luxury text-2xl md:text-4xl text-[#241A17] placeholder:text-[#241A17]/35 focus:outline-none"
              />
            </form>

            {results.length > 0 ? (
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.16em] text-[#241A17]/60 mb-4">
                  Matching Pieces ({results.length})
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {results.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.slug}`}
                      onClick={closeSearch}
                      className="group block"
                    >
                      <div className="aspect-[3/4] bg-[#EDE3D5] overflow-hidden mb-2.5">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <h4 className="font-luxury text-lg group-hover:text-[#641C34]">
                        {product.name}
                      </h4>
                      <p className="font-ui text-xs text-[#241A17]/75">
                        {formatINR(product.price)}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.16em] text-[#241A17]/60 mb-4">
                  Popular Searches
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      onClick={() => {
                        closeSearch();
                        navigate(`/search?q=${encodeURIComponent(term)}`);
                      }}
                      className="px-4 py-2 border border-[#C5A46D]/40 text-xs font-ui uppercase tracking-[0.12em] hover:bg-[#641C34] hover:text-[#FFFBF4] transition-colors inline-flex items-center gap-1.5"
                    >
                      {term} <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
