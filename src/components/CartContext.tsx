"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CartItem, ProductDTO, PurchaseMode } from "@/lib/types";
import { calculateShippingFee } from "@/lib/format";

const STORAGE_KEY = "uniqpal_couture_bag_v1";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (
    product: ProductDTO,
    size: string,
    mode: PurchaseMode,
    quantity?: number
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  depositTotal: number;
  shippingFee: number;
  totalAmount: number;
  toast: string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore invalid storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((v) => !v), []);

  const addItem = useCallback(
    (
      product: ProductDTO,
      size: string,
      mode: PurchaseMode,
      quantity = 1
    ) => {
      const key = `${product.id}__${size}__${mode}`;
      const unitPrice = mode === "RENT" ? product.rentPrice : product.buyPrice;
      const deposit = mode === "RENT" ? product.deposit : 0;

      setItems((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(10, next[idx].quantity + quantity),
          };
          return next;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            sku: product.sku,
            slug: product.slug,
            title: product.title,
            collection: product.collection,
            image: product.image,
            size,
            mode,
            quantity,
            unitPrice,
            deposit,
            stock: product.stock,
          },
        ];
      });
      setToast(`${product.title} (${size}) added to your bag`);
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(10, quantity) } : i
      )
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const depositTotal = items.reduce(
    (sum, i) => sum + i.deposit * i.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const totalAmount = subtotal + depositTotal + shippingFee;

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
        depositTotal,
        shippingFee,
        totalAmount,
        toast,
      }}
    >
      {children}
      {toast && !isOpen && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] bg-espresso text-ivory border border-gold/50 px-5 py-3 text-xs tracking-[0.14em] uppercase shadow-2xl animate-fade-up pointer-events-none"
        >
          {toast}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
