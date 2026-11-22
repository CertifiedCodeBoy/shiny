'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Product } from '@/data/shiny/types';

const STORAGE_KEY = 'shiny.cart.v1';

export type CartLine = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  metal: string;
  size: string;
  quantity: number;
  maxStock?: number;
  isJewelry?: boolean;
};

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  deliveryFees: Record<string, number>;
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: Product,
    metal: string,
    size: string,
    quantity?: number,
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const lineKey = (productId: string, metal: string, size: string) =>
  `${productId}::${metal}::${size}`;

export function CartProvider({
  children,
  deliveryFee,
  deliveryFees,
}: {
  children: React.ReactNode;
  deliveryFee: number;
  deliveryFees: Record<string, number>;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setLines(
            parsed.filter(
              (line) =>
                line &&
                typeof line.key === 'string' &&
                typeof line.quantity === 'number' &&
                line.quantity > 0,
            ),
          );
        }
      }
    } catch {
      // Ignore malformed cart data.
    } finally {
      loaded.current = true;
    }
  }, []);

  useEffect(() => {
    if (!loaded.current) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage may be unavailable (private mode); the cart still works in memory.
    }
  }, [lines]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (product: Product, metal: string, size: string, quantity = 1) => {
      const key = lineKey(product.id, metal, size);
      const isJewelry = product.categoryPath.some(
        (category) => category.slug === 'jewelry',
      );
      const variant = product.variants.find(
        (candidate) => candidate.metal === metal && candidate.size === size,
      );
      const maxStock =
        product.productType === 'SIMPLE'
          ? (variant?.stock ?? 0)
          : product.stock;
      setLines((current) => {
        const existing = current.find((line) => line.key === key);
        if (existing) {
          return current.map((line) =>
            line.key === key
              ? {
                  ...line,
                  maxStock,
                  isJewelry,
                  quantity: Math.min(
                    Math.max(1, maxStock || quantity),
                    line.quantity + quantity,
                  ),
                }
              : line,
          );
        }
        return [
          ...current,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0],
            metal,
            size,
            quantity: Math.min(Math.max(1, maxStock || quantity), quantity),
            maxStock,
            isJewelry,
          },
        ];
      });
    },
    [],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setLines((current) =>
      current.map((line) => {
        if (line.key !== key) {
          return line;
        }
        const max =
          line.maxStock && line.maxStock > 0 ? line.maxStock : Infinity;
        return {
          ...line,
          quantity: Math.min(max, Math.max(1, Math.floor(quantity))),
        };
      }),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setLines((current) => current.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const itemCount = useMemo(
    () => lines.reduce((total, line) => total + line.quantity, 0),
    [lines],
  );

  const subtotal = useMemo(
    () => lines.reduce((total, line) => total + line.price * line.quantity, 0),
    [lines],
  );

  const total = itemCount > 0 ? subtotal + deliveryFee : 0;

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount,
      subtotal,
      deliveryFee,
      deliveryFees,
      total,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      lines,
      itemCount,
      subtotal,
      deliveryFee,
      deliveryFees,
      total,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
