import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const FREE_SHIPPING_THRESHOLD = 1500;

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      discountCode: '',
      addItem: (product, variant = {}) => {
        const size = variant.size || product.sizes?.[0] || 'M';
        const color = variant.color || product.colors?.[0]?.name || 'Default';
        const quantity = variant.quantity || 1;
        const key = `${product.id}-${size}-${color}`;

        set((state) => {
          const existing = state.items.find((item) => item.key === key);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.key === key
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                key,
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                originalPrice: product.originalPrice,
                image: product.images[0],
                size,
                color,
                quantity,
              },
            ],
          };
        });
      },
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),
      updateQuantity: (key, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.key !== key)
              : state.items.map((item) =>
                  item.key === key ? { ...item, quantity } : item
                ),
        })),
      clearCart: () => set({ items: [], discountCode: '' }),
      setDiscountCode: (discountCode) => set({ discountCode }),
      getSubtotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
      getFreeShippingRemaining: () => {
        const subtotal = get().getSubtotal();
        return Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
      },
    }),
    {
      name: 'kalakruti-cart',
    }
  )
);
