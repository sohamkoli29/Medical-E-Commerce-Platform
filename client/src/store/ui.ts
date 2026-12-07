"use client";

import { create } from "zustand";

interface UiState {
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  /** Set during logout so account pages don't bounce to /login while the session clears. */
  loggingOut: boolean;
  setLoggingOut: (value: boolean) => void;
}

export const useUi = create<UiState>()((set) => ({
  cartOpen: false,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  loggingOut: false,
  setLoggingOut: (loggingOut) => set({ loggingOut }),
}));
