import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Product } from '@/lib/types';

export const MAX_QUANTITY = 99;

export type CartItem = {
  productId: number;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  price: number;
  finalPrice: number;
  discountPercent: number;
  stock: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
  syncStock: (productId: number, stock: number) => void;
};

const maxFor = (stock: number) => Math.min(stock, MAX_QUANTITY);

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      add: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id);
          const base: CartItem = {
            productId: product.id,
            name: product.name,
            brand: product.brand?.name ?? null,
            imageUrl: product.images[0]?.thumbnailUrl ?? null,
            price: product.price,
            finalPrice: product.finalPrice,
            discountPercent: product.discountPercent,
            stock: product.stock,
            quantity: Math.min((existing?.quantity ?? 0) + quantity, maxFor(product.stock)),
          };
          if (base.quantity <= 0) return state;
          return existing
            ? { items: state.items.map((i) => (i.productId === product.id ? base : i)) }
            : { items: [...state.items, base] };
        }),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId
                ? { ...i, quantity: Math.max(0, Math.min(quantity, maxFor(i.stock))) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),

      remove: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),

      clear: () => set({ items: [] }),

      syncStock: (productId, stock) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId
                ? { ...i, stock, quantity: Math.min(i.quantity, maxFor(stock)) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
    }),
    {
      name: 'techstore.cart',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const cartCount = (items: CartItem[]) => items.reduce((acc, i) => acc + i.quantity, 0);

export const cartTotals = (items: CartItem[]) => {
  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const total = items.reduce((acc, i) => acc + i.finalPrice * i.quantity, 0);
  return { subtotal, discount: subtotal - total, total };
};
