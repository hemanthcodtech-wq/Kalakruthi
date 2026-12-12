import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useCartStore } from '../../stores/cartStore';
import { formatINR } from '../../services/products';

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView, openCart, addToast } = useUIStore();
  const addItem = useCartStore((s) => s.addItem);
  const [selectedSize, setSelectedSize] = useState('');

  if (!quickViewProduct) return null;

  const activeSize = selectedSize || quickViewProduct.sizes?.[0] || 'M';

  const handleAdd = () => {
    addItem(quickViewProduct, {
      size: activeSize,
      color: quickViewProduct.colors?.[0]?.name,
    });
    addToast(`${quickViewProduct.name} added to bag`);
    closeQuickView();
    openCart();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeQuickView}
        className="fixed inset-0 z-50 bg-[#241A17]/60 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#FFFBF4] text-[#241A17] max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 border border-[#C5A46D]/30 relative overflow-hidden"
        >
          <button
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="absolute top-3 right-3 z-10 p-2 bg-[#FFFBF4]/80"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="aspect-[3/4] bg-[#EDE3D5]">
            <img
              src={quickViewProduct.images[0]}
              alt={quickViewProduct.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 md:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">
                {quickViewProduct.category}
              </p>
              <h3 className="font-luxury text-3xl">{quickViewProduct.name}</h3>
              <div className="flex items-center gap-3">
                <span className="font-ui text-lg font-medium">
                  {formatINR(quickViewProduct.price)}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="font-ui text-sm text-[#241A17]/45 line-through">
                    {formatINR(quickViewProduct.originalPrice)}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#241A17]/75 leading-relaxed">
                {quickViewProduct.description}
              </p>

              <div className="pt-2">
                <p className="font-ui text-xs uppercase tracking-[0.14em] mb-2">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-1.5 text-xs font-ui border transition-colors ${
                        activeSize === size
                          ? 'bg-[#641C34] text-[#FFFBF4] border-[#641C34]'
                          : 'border-[#C5A46D]/40 hover:border-[#641C34]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4">
              <button
                onClick={handleAdd}
                className="w-full py-3.5 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.16em] hover:bg-[#481323] transition-colors"
              >
                Add to Bag
              </button>
              <Link
                to={`/products/${quickViewProduct.slug}`}
                onClick={closeQuickView}
                className="block w-full py-3 border border-[#C5A46D]/50 text-center font-ui text-xs uppercase tracking-[0.16em] hover:border-[#641C34]"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
