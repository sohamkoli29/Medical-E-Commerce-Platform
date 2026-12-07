"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { MedicineCard } from "@/types/medicine";

export const MAX_QTY_PER_ITEM = 10;

export interface CartLine {
  medicineId: string;
  slug: string;
  name: string;
  strength: string;
  imageUrl: string;
  price: number;
  mrp: number;
  stock: number;
  requiresPrescription: boolean;
  qty: number;
}

interface CartState {
  lines: CartLine[];
  add: (medicine: MedicineCard, qty?: number) => void;
  setQty: (medicineId: string, qty: number) => void;
  remove: (medicineId: string) => void;
  clear: () => void;
  /** Replace everything, e.g. with the saved cart from the server after login. */
  replace: (lines: CartLine[]) => void;
}

const clampQty = (qty: number, stock: number) => Math.max(1, Math.min(qty, stock, MAX_QTY_PER_ITEM));

/**
 * Guest-friendly cart kept in localStorage. CartSync merges it into the saved server cart on
 * login and mirrors later changes. Prices here are for display only: the server re-reads prices
 * and checks stock when the order is placed.
 */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (m, qty = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.medicineId === m.id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.medicineId === m.id ? { ...l, qty: clampQty(l.qty + qty, m.stock), stock: m.stock, price: m.price } : l,
              ),
            };
          }
          const line: CartLine = {
            medicineId: m.id,
            slug: m.slug,
            name: m.name,
            strength: m.strength,
            imageUrl: m.imageUrl,
            price: m.price,
            mrp: m.mrp,
            stock: m.stock,
            requiresPrescription: m.requiresPrescription,
            qty: clampQty(qty, m.stock),
          };
          return { lines: [...state.lines, line] };
        }),
      setQty: (id, qty) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.medicineId === id ? { ...l, qty: clampQty(qty, l.stock) } : l)),
        })),
      remove: (id) => set((state) => ({ lines: state.lines.filter((l) => l.medicineId !== id) })),
      clear: () => set({ lines: [] }),
      replace: (lines) => set({ lines }),
    }),
    { name: "dawa-cart", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.qty, 0);
export const selectSubtotal = (s: CartState) => s.lines.reduce((n, l) => n + l.qty * l.price, 0);
