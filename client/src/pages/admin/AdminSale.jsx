import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Percent, Tag, RotateCcw } from 'lucide-react';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';
import { formatINR, getDiscountPercent } from '../../services/products';

export default function AdminSale() {
  const { products, categories, updateProduct } = useAdminStore();
  const addToast = useUIStore((s) => s.addToast);

  const [targetType, setTargetType] = useState('category');
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.slug || '');
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [discountPercent, setDiscountPercent] = useState(15);
  const [applying, setApplying] = useState(false);

  const onSaleProducts = useMemo(
    () => products.filter((p) => p.originalPrice && p.originalPrice > p.price),
    [products]
  );

  const toggleProduct = (id) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleApplyOffer = async (e) => {
    e.preventDefault();
    const pct = Number(discountPercent);
    if (pct <= 0 || pct >= 95) {
      addToast('Enter a discount between 1% and 94%.', 'error');
      return;
    }

    const targets =
      targetType === 'category'
        ? products.filter((p) => p.collection === (selectedCategory || categories[0]?.slug))
        : products.filter((p) => selectedProductIds.includes(p.id));

    if (targets.length === 0) {
      addToast('No matching products selected.', 'error');
      return;
    }

    setApplying(true);
    try {
      for (const p of targets) {
        const baseOriginal = p.originalPrice && p.originalPrice > p.price ? p.originalPrice : p.price;
        const newPrice = Math.round(baseOriginal * (1 - pct / 100));
        await updateProduct(p.id, {
          originalPrice: baseOriginal,
          price: newPrice,
        });
      }
      addToast(`Applied ${pct}% sale to ${targets.length} product(s).`);
      setSelectedProductIds([]);
    } catch (err) {
      addToast(err.message || 'Failed to apply sale.', 'error');
    } finally {
      setApplying(false);
    }
  };

  const handleRemoveSale = async (p) => {
    if (!p.originalPrice) return;
    try {
      await updateProduct(p.id, {
        price: p.originalPrice,
        originalPrice: p.originalPrice,
      });
      addToast(`Removed sale from ${p.name}.`);
    } catch (err) {
      addToast(err.message || 'Failed to remove sale.', 'error');
    }
  };

  return (
    <>
      <Helmet>
        <title>Sale &amp; Offers | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        <form
          onSubmit={handleApplyOffer}
          className="bg-white border border-[#E9E4DF] rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center gap-2 border-b border-[#E9E4DF] pb-3">
            <Percent className="w-5 h-5 text-[#B8956A]" />
            <h2 className="font-luxury text-2xl">Create Sale / Offer</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-ui text-[#81766B] mb-1.5">Apply Offer To</label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5]"
              >
                <option value="category">Entire Category</option>
                <option value="products">Specific Products</option>
              </select>
            </div>

            {targetType === 'category' ? (
              <div>
                <label className="block font-ui text-[#81766B] mb-1.5">Select Category</label>
                <select
                  value={selectedCategory || categories[0]?.slug || ''}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5]"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block font-ui text-[#81766B] mb-1.5">
                  Selected Products ({selectedProductIds.length})
                </label>
                <div className="max-h-32 overflow-y-auto border border-[#E9E4DF] rounded-lg p-2 space-y-1 bg-[#FAF8F5]">
                  {products.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedProductIds.includes(p.id)}
                        onChange={() => toggleProduct(p.id)}
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block font-ui text-[#81766B] mb-1.5">Discount (%)</label>
              <input
                type="number"
                min="1"
                max="94"
                required
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={applying}
            className="px-6 py-2.5 rounded-lg bg-[#493326] text-white font-ui text-xs uppercase tracking-wider hover:bg-[#241B17] disabled:opacity-60"
          >
            {applying ? 'Applying Offer...' : 'Apply Sale Offer'}
          </button>
        </form>

        {/* Active Sale Products */}
        <div className="bg-white border border-[#E9E4DF] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E9E4DF] flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#B8956A]" />
            <h3 className="font-luxury text-xl">
              Products Currently On Sale ({onSaleProducts.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Original Price</th>
                  <th className="p-4">Sale Price</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4DF]">
                {onSaleProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4 font-medium">{p.name}</td>
                    <td className="p-4 text-[#81766B]">{p.category}</td>
                    <td className="p-4 line-through text-[#81766B]">{formatINR(p.originalPrice)}</td>
                    <td className="p-4 font-medium text-[#16A34A]">{formatINR(p.price)}</td>
                    <td className="p-4">{getDiscountPercent(p.price, p.originalPrice)}% OFF</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleRemoveSale(p)}
                        className="px-3 py-1.5 rounded-lg border border-[#E9E4DF] text-[#DC2626] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Remove Sale
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
