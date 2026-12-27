"use client";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "./types";

const key = (i: CartItem) => i.sku + JSON.stringify(i.customization ?? null);
/** What was just put in the bag, shown once by the bag sheet and never stored. */
export type Note = { name: string; variant?: string; image?: string | null; price: number };
type S = { items: CartItem[]; saved: string[]; coupon: string; setCoupon: (code: string) => void; note: Note | null; tell: (n: Note | null) => void; add: (i: CartItem) => void; qty: (index: number, q: number) => void; clear: () => void; toggle: (slug: string) => void };
export const useStore = create<S>()(persist((set) => ({
  items: [], saved: [], coupon: "", note: null,
  setCoupon: (coupon) => set({ coupon }),
  tell: (note) => set({ note }),
  add: (n) => set((s) => { const i = s.items.findIndex((x) => key(x) === key(n)); return { items: i < 0 ? [...s.items, n] : s.items.map((x, j) => (j === i ? { ...x, quantity: Math.min(20, x.quantity + n.quantity) } : x)) }; }),
  qty: (i, q) => set((s) => ({ items: q < 1 ? s.items.filter((_, j) => j !== i) : s.items.map((x, j) => (j === i ? { ...x, quantity: Math.min(20, q) } : x)) })),
  clear: () => set({ items: [], coupon: "" }),
  toggle: (slug) => set((s) => ({ saved: s.saved.includes(slug) ? s.saved.filter((x) => x !== slug) : [...s.saved, slug] })),
}), { name: "sakhi-kunj", partialize: ({ items, saved, coupon }) => ({ items, saved, coupon }) }));
/** False during SSR and the first client render, so stored values never cause a hydration mismatch. */
export function useReady() { const [r, s] = useState(false); useEffect(() => s(true), []); return r; }
