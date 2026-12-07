"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false during SSR and the first client render, true afterwards. Avoids hydration mismatches
 *  for values that only exist in the browser (like the persisted cart). */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
