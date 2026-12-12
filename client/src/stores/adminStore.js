import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function mapProduct(p) {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    slug: p.slug,
    category: p.category_slug || '',
    collection: p.category_slug || '',
    originalPrice: p.original_price,
    price: p.price,
    stock: p.stock ?? 0,
    lowStockThreshold: p.low_stock_threshold ?? 5,
    fabric: p.fabric || '',
    occasion: p.occasion || '',
    pattern: p.pattern || '',
    sleeveType: p.sleeve_type || '',
    neckline: p.neckline || '',
    care: p.care || '',
    description: p.description || '',
    images: Array.isArray(p.images) ? p.images : [],
    sizes: Array.isArray(p.sizes) ? p.sizes : ['S', 'M', 'L', 'XL'],
    colors: Array.isArray(p.colors) ? p.colors : [],
    active: p.active ?? true,
    isNewArrival: p.is_new_arrival ?? false,
    isBestSeller: p.is_best_seller ?? false,
    metaTitle: p.meta_title || '',
    metaDescription: p.meta_description || '',
  };
}

function mapCategory(c) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || '',
    image: c.image || '',
    bannerImage: c.banner_image || '',
    displayOrder: c.display_order ?? 1,
    active: c.active ?? true,
    createdAt: c.created_at ? String(c.created_at).slice(0, 10) : '',
  };
}

function mapOrder(o) {
  return {
    id: o.id,
    customerName: o.customer_name,
    customerEmail: o.customer_email,
    phone: o.phone,
    shippingAddress: o.shipping_address,
    date: o.created_at ? String(o.created_at).slice(0, 10) : '',
    items: Array.isArray(o.items) ? o.items : [],
    subtotal: o.subtotal,
    discount: o.discount ?? 0,
    deliveryCharge: o.delivery_charge ?? 0,
    tax: o.tax ?? 0,
    totalAmount: o.total_amount,
    refundAmount: o.refund_amount ?? 0,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    transactionId: o.transaction_id || '',
    orderStatus: o.order_status,
    courierName: o.courier_name || '',
    trackingNumber: o.tracking_number || '',
    trackingUrl: o.tracking_url || '',
    notes: o.notes || '',
    timeline: Array.isArray(o.timeline) ? o.timeline : [],
  };
}

function mapBanner(b) {
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle || '',
    description: b.description || '',
    desktopImage: b.desktop_image,
    mobileImage: b.mobile_image || b.desktop_image,
    buttonText: b.button_text || 'Explore Collection',
    redirectUrl: b.redirect_url || '/shop',
    alignment: b.alignment || 'left',
    displayOrder: b.display_order ?? 1,
    active: b.active ?? true,
    startDate: b.start_date || '',
    endDate: b.end_date || '',
  };
}

export const useAdminStore = create(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      adminUser: null,
      adminToken: null,
      loading: false,
      categories: [],
      products: [],
      orders: [],
      banners: [],

      login: async (email, password) => {
        const res = await fetch(`${API_BASE}/api/admin/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Invalid admin credentials.');
        }
        set({
          isAuthenticated: true,
          adminUser: data.user,
          adminToken: data.token,
        });
      },

      logout: () =>
        set({
          isAuthenticated: false,
          adminUser: null,
          adminToken: null,
          categories: [],
          products: [],
          orders: [],
          banners: [],
        }),

      fetchAllAdminData: async () => {
        const token = get().adminToken;
        if (!token) return;
        set({ loading: true });
        const headers = { Authorization: `Bearer ${token}` };
        try {
          const [catRes, prodRes, ordRes, banRes] = await Promise.all([
            fetch(`${API_BASE}/api/categories`, { headers }),
            fetch(`${API_BASE}/api/products`, { headers }),
            fetch(`${API_BASE}/api/orders`, { headers }),
            fetch(`${API_BASE}/api/banners`, { headers }),
          ]);
          const [cats, prods, ords, bans] = await Promise.all([
            catRes.ok ? catRes.json() : [],
            prodRes.ok ? prodRes.json() : [],
            ordRes.ok ? ordRes.json() : [],
            banRes.ok ? banRes.json() : [],
          ]);
          set({
            categories: Array.isArray(cats) ? cats.map(mapCategory) : [],
            products: Array.isArray(prods) ? prods.map(mapProduct) : [],
            orders: Array.isArray(ords) ? ords.map(mapOrder) : [],
            banners: Array.isArray(bans) ? bans.map(mapBanner) : [],
          });
        } finally {
          set({ loading: false });
        }
      },

      // Categories CRUD
      addCategory: async (cat) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/categories`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            image: cat.image,
            banner_image: cat.bannerImage,
            display_order: cat.displayOrder,
            active: cat.active,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add category');
        set((s) => ({ categories: [...s.categories, mapCategory(data)] }));
      },

      updateCategory: async (id, patch) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/categories/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: patch.name,
            slug: patch.slug,
            description: patch.description,
            image: patch.image,
            display_order: patch.displayOrder,
            active: patch.active,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update category');
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? mapCategory(data) : c)),
        }));
      },

      deleteCategory: async (id) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/categories/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete category');
        set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
      },

      // Products CRUD
      addProduct: async (prod) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            sku: prod.sku,
            name: prod.name,
            slug: prod.slug,
            category_slug: prod.collection,
            original_price: prod.originalPrice,
            price: prod.price,
            stock: prod.stock,
            fabric: prod.fabric,
            occasion: prod.occasion,
            pattern: prod.pattern,
            sleeve_type: prod.sleeveType,
            neckline: prod.neckline,
            care: prod.care,
            description: prod.description,
            images: prod.images,
            sizes: prod.sizes,
            colors: prod.colors,
            active: prod.active,
            is_new_arrival: prod.isNewArrival,
            is_best_seller: prod.isBestSeller,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add product');
        set((s) => ({ products: [mapProduct(data), ...s.products] }));
      },

      updateProduct: async (id, patch) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/products/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: patch.name,
            price: patch.price,
            original_price: patch.originalPrice,
            stock: patch.stock,
            active: patch.active,
            description: patch.description,
            fabric: patch.fabric,
            occasion: patch.occasion,
            pattern: patch.pattern,
            sleeve_type: patch.sleeveType,
            neckline: patch.neckline,
            care: patch.care,
            images: patch.images,
            sizes: patch.sizes,
            colors: patch.colors,
            is_new_arrival: patch.isNewArrival,
            is_best_seller: patch.isBestSeller,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update product');
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? mapProduct(data) : p)),
        }));
      },

      deleteProduct: async (id) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/products/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete product');
        set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
      },

      // Orders Management
      updateOrder: async (id, patch) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/orders/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_status: patch.orderStatus,
            courier_name: patch.courierName,
            tracking_number: patch.trackingNumber,
            tracking_url: patch.trackingUrl,
            notes: patch.notes,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update order');
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id ? mapOrder(data) : o)),
        }));
      },

      // Banners CRUD
      addBanner: async (ban) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/banners`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: ban.title,
            subtitle: ban.subtitle,
            description: ban.description,
            desktop_image: ban.desktopImage,
            mobile_image: ban.mobileImage,
            button_text: ban.buttonText,
            redirect_url: ban.redirectUrl,
            display_order: ban.displayOrder,
            active: ban.active,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add banner');
        set((s) => ({ banners: [...s.banners, mapBanner(data)] }));
      },

      updateBanner: async (id, patch) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/banners/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: patch.title,
            subtitle: patch.subtitle,
            active: patch.active,
            display_order: patch.displayOrder,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update banner');
        set((s) => ({
          banners: s.banners.map((b) => (b.id === id ? mapBanner(data) : b)),
        }));
      },

      deleteBanner: async (id) => {
        const token = get().adminToken;
        const res = await fetch(`${API_BASE}/api/banners/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete banner');
        set((s) => ({ banners: s.banners.filter((b) => b.id !== id) }));
      },

      reorderBanners: (banners) => set({ banners }),
    }),
    {
      name: 'kalakruti-admin-store',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        adminUser: state.adminUser,
        adminToken: state.adminToken,
      }),
    }
  )
);
