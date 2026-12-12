const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function mapDbProduct(p) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category_slug || '',
    collection: p.category_slug || '',
    price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : null,
    isNewArrival: Boolean(p.is_new_arrival),
    isBestSeller: Boolean(p.is_best_seller),
    inStock: (p.stock ?? 0) > 0,
    fabric: p.fabric || '',
    occasion: p.occasion || '',
    pattern: p.pattern || '',
    sizes: Array.isArray(p.sizes) ? p.sizes : ['S', 'M', 'L', 'XL'],
    colors: Array.isArray(p.colors) ? p.colors : [],
    images: Array.isArray(p.images) ? p.images : [],
    description: p.description || '',
    care: p.care || 'Gentle hand wash separately in cold water.',
    active: p.active ?? true,
  };
}

export async function fetchProducts(filters = {}) {
  let result = [];
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows)) {
        result = rows.map(mapDbProduct).filter((p) => p.active !== false);
      }
    }
  } catch {
    return [];
  }

  if (filters.collection) {
    if (filters.collection === 'new-arrivals') {
      result = result.filter((p) => p.isNewArrival);
    } else if (filters.collection === 'best-sellers') {
      result = result.filter((p) => p.isBestSeller);
    } else if (filters.collection === 'sale') {
      result = result.filter((p) => p.originalPrice && p.originalPrice > p.price);
    } else {
      result = result.filter((p) => p.collection === filters.collection);
    }
  }

  if (filters.category) {
    result = result.filter((p) => p.category === filters.category);
  }

  if (filters.size) {
    result = result.filter((p) => p.sizes.includes(filters.size));
  }

  if (filters.occasion) {
    result = result.filter((p) => p.occasion === filters.occasion);
  }

  if (filters.maxPrice) {
    result = result.filter((p) => p.price <= Number(filters.maxPrice));
  }

  if (filters.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q)
    );
  }

  if (filters.sort) {
    switch (filters.sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'alpha':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
        result.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      case 'best-selling':
        result.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        break;
      default:
        break;
    }
  }

  return result;
}

export async function fetchProductBySlug(slug) {
  const all = await fetchProducts();
  return all.find((p) => p.slug === slug) || null;
}
