'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import type { Bouquet, ShopSettings } from '@/lib/types';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  lead_days: number;
  qty: number;
}

type Action =
  | { type: 'LOAD'; items: CartItem[] }
  | { type: 'ADD'; item: Omit<CartItem, 'qty'>; qty: number }
  | { type: 'SET_QTY'; id: string; qty: number }
  | { type: 'REMOVE'; id: string }
  | { type: 'CLEAR' };

const STORAGE_KEY = 'twisoom-cart-v2';
const clamp = (n: number) => Math.max(1, Math.min(99, n));

function reducer(state: CartItem[], a: Action): CartItem[] {
  switch (a.type) {
    case 'LOAD': return a.items;
    case 'ADD': {
      const found = state.find((i) => i.id === a.item.id);
      if (found) return state.map((i) => (i.id === a.item.id ? { ...i, price: a.item.price, lead_days: a.item.lead_days, qty: clamp(i.qty + a.qty) } : i));
      return [...state, { ...a.item, qty: clamp(a.qty) }];
    }
    case 'SET_QTY': return state.map((i) => (i.id === a.id ? { ...i, qty: clamp(a.qty) } : i));
    case 'REMOVE': return state.filter((i) => i.id !== a.id);
    case 'CLEAR': return [];
  }
}

interface CartValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (b: Bouquet, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toast: string;
  settings: ShopSettings;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children, settings }: { children: ReactNode; settings: ShopSettings }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [loaded, setLoaded] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Load saved cart after first render (avoids server/client mismatch)
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(raw)) dispatch({ type: 'LOAD', items: raw });
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const addItem = useCallback((b: Bouquet, qty = 1) => {
    dispatch({ type: 'ADD', item: { id: b.id, name: b.name, price: b.price, image_url: b.image_url, lead_days: b.lead_days ?? 0 }, qty });
    setToast(`${b.name} added to cart`);
  }, []);

  const value = useMemo<CartValue>(() => ({
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
    addItem,
    setQty: (id, qty) => dispatch({ type: 'SET_QTY', id, qty }),
    removeItem: (id) => dispatch({ type: 'REMOVE', id }),
    clear: () => dispatch({ type: 'CLEAR' }),
    isOpen,
    openCart: () => setOpen(true),
    closeCart: () => setOpen(false),
    toast,
    settings,
  }), [items, isOpen, toast, addItem, settings]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
