import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Search, Edit2, Trash2, Copy, Download, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';
import { formatINR, getDiscountPercent } from '../../services/products';

export default function AdminProducts() {
  const { products, categories, adminToken, addProduct, updateProduct, deleteProduct } =
    useAdminStore();
  const addToast = useUIStore((s) => s.addToast);
  const [uploading, setUploading] = useState(false);

  const handleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiBase}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setForm((prev) => ({ ...prev, image: data.url }));
      addToast('Media uploaded to Cloudinary.');
    } catch (err) {
      addToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'Kurtis',
    collection: 'kurtis',
    originalPrice: '',
    price: '',
    stock: 10,
    lowStockThreshold: 5,
    fabric: 'Pure Cotton',
    occasion: 'Everyday Elegance',
    pattern: 'Floral & Lace',
    sleeveType: 'Three-Quarter',
    neckline: 'V-Neck',
    sizes: 'S, M, L, XL',
    colorVariants: [
      {
        name: 'Primary Burgundy',
        hex: '#641C34',
        sizes: 'S, M, L, XL',
        sizePrices: 'S:1499, M:1599, L:1699, XL:1799',
        price: '',
        images: [],
      },
    ],
    care: 'Gentle hand wash separately in cold water.',
    image: '',
    description: '',
    active: true,
    isNewArrival: false,
    isBestSeller: false,
    metaTitle: '',
    metaDescription: '',
  });

  const stats = useMemo(() => {
    return {
      total: products.length,
      active: products.filter((p) => p.active).length,
      inactive: products.filter((p) => !p.active).length,
      inStock: products.filter((p) => p.stock > 0).length,
      outOfStock: products.filter((p) => p.stock <= 0).length,
      lowStock: products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 5)).length,
    };
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      const matchCat = catFilter === 'All' || p.collection === catFilter;
      const matchStock =
        stockFilter === 'All' ||
        (stockFilter === 'in' && p.stock > 0) ||
        (stockFilter === 'out' && p.stock <= 0);
      return matchSearch && matchCat && matchStock;
    });
  }, [products, search, catFilter, stockFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      sku: `KK-${1001 + products.length}`,
      category: categories[0]?.name || 'Kurtis',
      collection: categories[0]?.slug || 'kurtis',
      originalPrice: '',
      price: '',
      stock: 10,
      fabric: 'Pure Cotton',
      occasion: 'Everyday Elegance',
      image: '',
      description: '',
      active: true,
      isNewArrival: true,
      isBestSeller: false,
      metaTitle: '',
      metaDescription: '',
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      category: p.category || '',
      collection: p.collection || '',
      originalPrice: p.originalPrice || '',
      price: p.price || '',
      stock: p.stock ?? 0,
      fabric: p.fabric || '',
      occasion: p.occasion || '',
      pattern: p.pattern || '',
      sleeveType: p.sleeveType || '',
      neckline: p.neckline || '',
      sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : p.sizes || 'S, M, L, XL',
      colorVariants: Array.isArray(p.colors) && p.colors.length > 0
        ? p.colors.map((c) => ({
            name: c.name || '',
            hex: c.hex || '#641C34',
            sizes: c.sizes || 'S, M, L, XL',
            sizePrices: c.sizePrices || '',
            price: c.price || '',
            images: Array.isArray(c.images) ? c.images : c.image ? [c.image] : [],
          }))
        : [{ name: 'Primary Burgundy', hex: '#641C34', sizes: 'S, M, L, XL', sizePrices: '', price: '', images: [] }],
      care: p.care || '',
      image: p.images?.[0] || '',
      description: p.description || '',
      active: p.active ?? true,
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      metaTitle: p.metaTitle || '',
      metaDescription: p.metaDescription || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const price = Number(form.price);
    const originalPrice = form.originalPrice ? Number(form.originalPrice) : null;
    if (originalPrice && price > originalPrice) {
      addToast('Selling price cannot exceed original price.', 'error');
      return;
    }

    const payload = {
      ...form,
      price,
      originalPrice,
      stock: Math.max(0, Number(form.stock)),
      slug: form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      sizes: String(form.sizes || 'S, M, L, XL')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: (form.colorVariants || [])
        .filter((c) => c.name.trim())
        .map((c) => {
          const parsedSizePrices = {};
          String(c.sizePrices || '')
            .split(',')
            .forEach((pair) => {
              const [sz, pr] = pair.split(':').map((x) => x.trim());
              if (sz && pr && !Number.isNaN(Number(pr))) {
                parsedSizePrices[sz] = Number(pr);
              }
            });
          return {
            ...c,
            sizePricesMap: parsedSizePrices,
          };
        }),
      images: [
        form.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85',
        ...(form.colorVariants || []).flatMap((c) => c.images || (c.image ? [c.image] : [])),
      ],
      inStock: Number(form.stock) > 0,
    };

    if (editing) {
      updateProduct(editing.id, payload);
      addToast('Product updated.');
    } else {
      addProduct(payload);
      addToast('Product added.');
    }
    setModalOpen(false);
  };

  const handleDelete = async (p) => {
    const res = await Swal.fire({
      title: `Delete "${p.name}"?`,
      text: 'Historical order records will be preserved.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      confirmButtonText: 'Delete',
    });
    if (res.isConfirmed) {
      deleteProduct(p.id);
      addToast('Product removed.');
    }
  };

  return (
    <>
      <Helmet>
        <title>Products | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Products', val: stats.total },
            { label: 'Active', val: stats.active },
            { label: 'Inactive', val: stats.inactive },
            { label: 'In-Stock', val: stats.inStock },
            { label: 'Out-of-Stock', val: stats.outOfStock },
            { label: 'Low-Stock', val: stats.lowStock },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-[#E9E4DF] rounded-xl p-4">
              <p className="text-[11px] font-ui text-[#81766B]">{s.label}</p>
              <p className="font-luxury text-2xl font-semibold mt-1">{s.val}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E9E4DF] rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#81766B] absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E9E4DF] text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E9E4DF] text-xs bg-[#FAF8F5]"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E9E4DF] text-xs bg-[#FAF8F5]"
            >
              <option value="All">All Stock</option>
              <option value="in">In Stock</option>
              <option value="out">Out of Stock</option>
            </select>
            <button
              onClick={openAdd}
              className="px-4 py-2 rounded-lg bg-[#493326] text-white text-xs font-ui inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Product
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E9E4DF] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E4DF]">
              {filtered.map((p) => {
                const disc = getDiscountPercent(p.price, p.originalPrice);
                return (
                  <tr key={p.id}>
                    <td className="p-4 flex items-center gap-3">
                      <img src={p.images[0]} alt={p.name} className="w-10 h-12 rounded object-cover" />
                      <span className="font-medium max-w-[180px] truncate">{p.name}</span>
                    </td>
                    <td className="p-4 text-[#81766B]">{p.sku}</td>
                    <td className="p-4">{p.category}</td>
                    <td className="p-4 font-medium">{formatINR(p.price)}</td>
                    <td className="p-4">{disc > 0 ? `${disc}%` : '—'}</td>
                    <td className="p-4">
                      <span className={p.stock <= 0 ? 'text-[#DC2626] font-medium' : ''}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => updateProduct(p.id, { active: !p.active })}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                          p.active ? 'bg-[#16A34A]/15 text-[#16A34A]' : 'bg-[#81766B]/15 text-[#81766B]'
                        }`}
                      >
                        {p.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-[#493326]" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          addProduct({ ...p, name: `${p.name} (Copy)`, sku: `${p.sku}-C` });
                          addToast('Product duplicated.');
                        }}
                        className="p-1.5 text-[#81766B]"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(p)} className="p-1.5 text-[#DC2626]" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSave}
            data-lenis-prevent
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto overscroll-contain p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E9E4DF] pb-3">
              <h2 className="font-luxury text-2xl">
                {editing ? 'Edit Product' : 'Add Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                required
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                required
                placeholder="SKU"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <select
                value={form.collection}
                onChange={(e) => {
                  const sel = categories.find((c) => c.slug === e.target.value);
                  setForm({
                    ...form,
                    collection: e.target.value,
                    category: sel?.name || e.target.value,
                  });
                }}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5]"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Original Price (₹)"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                required
                type="number"
                placeholder="Selling Price (₹)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Stock Quantity"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Fabric / Material (e.g. Pure Cotton, Silk Blend)"
                value={form.fabric}
                onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Occasion (e.g. Festive, Everyday, Workwear)"
                value={form.occasion}
                onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Pattern (e.g. Zari Border, Floral, Embroidery)"
                value={form.pattern}
                onChange={(e) => setForm({ ...form, pattern: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Sleeve Type (e.g. Three-Quarter, Sleeveless)"
                value={form.sleeveType}
                onChange={(e) => setForm({ ...form, sleeveType: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Neckline (e.g. V-Neck, Round, Boat Neck)"
                value={form.neckline}
                onChange={(e) => setForm({ ...form, neckline: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Sizes (e.g. XS, S, M, L, XL, Free Size)"
                value={form.sizes}
                onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <input
                placeholder="Wash Care (e.g. Dry clean only)"
                value={form.care}
                onChange={(e) => setForm({ ...form, care: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
              />
              <div className="sm:col-span-2 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                <input
                  placeholder="Main Image / Video URL"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
                />
                <label className="cursor-pointer inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5] text-[#493326] font-medium shrink-0">
                  <span>{uploading ? 'Uploading...' : 'Upload Main (Cloudinary)'}</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleMediaUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Per-Colour Variant Images, Sizes & Prices */}
            <div className="space-y-3 border border-[#E9E4DF] rounded-xl p-3.5 bg-[#FAF8F5]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#211A16]">
                  Colour Variants (Sizes, Price &amp; Multiple Cloudinary Images)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      colorVariants: [
                        ...(form.colorVariants || []),
                        { name: '', hex: '#C5A46D', sizes: 'S, M, L, XL', price: '', images: [] },
                      ],
                    })
                  }
                  className="text-xs text-[#493326] underline"
                >
                  + Add Colour
                </button>
              </div>
              {(form.colorVariants || []).map((cv, idx) => (
                <div key={idx} className="space-y-2 p-2.5 rounded-lg border border-[#E9E4DF] bg-white text-xs">
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <input
                      placeholder="Colour Name"
                      value={cv.name}
                      onChange={(e) => {
                        const next = [...form.colorVariants];
                        next[idx].name = e.target.value;
                        setForm({ ...form, colorVariants: next });
                      }}
                      className="col-span-4 px-2.5 py-1.5 rounded border border-[#E9E4DF]"
                    />
                    <input
                      type="color"
                      value={cv.hex}
                      onChange={(e) => {
                        const next = [...form.colorVariants];
                        next[idx].hex = e.target.value;
                        setForm({ ...form, colorVariants: next });
                      }}
                      className="col-span-1 h-8 w-full rounded border border-[#E9E4DF]"
                    />
                    <input
                      placeholder="Sizes (S, M, L)"
                      value={cv.sizes || ''}
                      onChange={(e) => {
                        const next = [...form.colorVariants];
                        next[idx].sizes = e.target.value;
                        setForm({ ...form, colorVariants: next });
                      }}
                      className="col-span-3 px-2.5 py-1.5 rounded border border-[#E9E4DF]"
                    />
                    <input
                      type="number"
                      placeholder="Base Price (₹)"
                      value={cv.price || ''}
                      onChange={(e) => {
                        const next = [...form.colorVariants];
                        next[idx].price = e.target.value;
                        setForm({ ...form, colorVariants: next });
                      }}
                      className="col-span-3 px-2.5 py-1.5 rounded border border-[#E9E4DF]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = form.colorVariants.filter((_, i) => i !== idx);
                        setForm({ ...form, colorVariants: next });
                      }}
                      className="col-span-1 text-[#DC2626] text-center"
                    >
                      ✕
                    </button>
                  </div>

                  <input
                    placeholder="Per-Size Prices (e.g. S:1499, M:1599, L:1699, XL:1799)"
                    value={cv.sizePrices || ''}
                    onChange={(e) => {
                      const next = [...form.colorVariants];
                      next[idx].sizePrices = e.target.value;
                      setForm({ ...form, colorVariants: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded border border-[#E9E4DF]"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E9E4DF] bg-[#FAF8F5] text-[#493326] font-medium">
                      <span>Upload Images/Videos (Cloudinary)</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          if (!files.length) return;
                          setUploading(true);
                          try {
                            const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                            const urls = [];
                            for (const file of files) {
                              const fd = new FormData();
                              fd.append('file', file);
                              const res = await fetch(`${apiBase}/api/upload`, {
                                method: 'POST',
                                headers: { Authorization: `Bearer ${adminToken}` },
                                body: fd,
                              });
                              const data = await res.json();
                              if (!res.ok) throw new Error(data.error || 'Upload failed');
                              urls.push(data.url);
                            }
                            const next = [...form.colorVariants];
                            next[idx].images = [...(next[idx].images || []), ...urls];
                            setForm({ ...form, colorVariants: next });
                            addToast(`${urls.length} media file(s) uploaded.`);
                          } catch (err) {
                            addToast(err.message || 'Upload failed.', 'error');
                          } finally {
                            setUploading(false);
                          }
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-[#81766B]">
                      {(cv.images || []).length} file(s) attached
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-[#211A16]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <span>Active</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isNewArrival}
                  onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                />
                <span>New Arrival</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isBestSeller}
                  onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                />
                <span>Best Seller</span>
              </label>
            </div>
            <label className="block text-xs text-[#81766B] cursor-pointer">
              <span className="inline-block px-3 py-1.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5] text-[#493326] font-medium">
                {uploading ? 'Uploading...' : 'Upload Image / Video (Cloudinary)'}
              </span>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleMediaUpload}
                className="hidden"
              />
            </label>
            <textarea
              rows={3}
              placeholder="Product Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-xs"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#493326] text-white font-ui text-xs uppercase tracking-wider"
            >
              Save Product
            </button>
          </form>
        </div>
      )}
    </>
  );
}
