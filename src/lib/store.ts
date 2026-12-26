"use client";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "./types";

const key = (i: CartItem) => i.sku + JSON.stringify(i.customization ?? null);
type S = { items: CartItem[]; saved: string[]; add: (i: CartItem) => void; qty: (index: number, q: number) => void; clear: () => void; toggle: (slug: string) => void };
export const useStore = create<S>()(persist((set) => ({
  items: [], saved: [],
  add: (n) => set((s) => { const i = s.items.findIndex((x) => key(x) === key(n)); return { items: i < 0 ? [...s.items, n] : s.items.map((x, j) => (j === i ? { ...x, quantity: Math.min(20, x.quantity + n.quantity) } : x)) }; }),
  qty: (i, q) => set((s) => ({ items: q < 1 ? s.items.filter((_, j) => j !== i) : s.items.map((x, j) => (j === i ? { ...x, quantity: Math.min(20, q) } : x)) })),
  clear: () => set({ items: [] }),
  toggle: (slug) => set((s) => ({ saved: s.saved.includes(slug) ? s.saved.filter((x) => x !== slug) : [...s.saved, slug] })),
}), { name: "sakhi-kunj" }));
/** False during SSR and the first client render, so stored values never cause a hydration mismatch. */
export function useReady() { const [r, s] = useState(false); useEffect(() => s(true), []); return r; }
