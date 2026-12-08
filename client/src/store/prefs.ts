"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface PrefsState {
  pincode: string | null;
  setPincode: (pincode: string | null) => void;
}

/** Small per-browser preferences (kept in localStorage). */
export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      pincode: null,
      setPincode: (pincode) => set({ pincode }),
    }),
    { name: "dawa-prefs", storage: createJSONStorage(() => localStorage) },
  ),
);
