"use client";

import { useEffect, useRef } from "react";
import { useMe } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { useCart, type CartLine } from "@/store/cart";

type Snapshot = Map<string, number>;
const snapshot = (lines: CartLine[]): Snapshot => new Map(lines.map((l) => [l.medicineId, l.qty]));

/**
 * Keeps the browser cart and the saved cart in step:
 *  - on login, merges the browser cart into the saved one and adopts the result;
 *  - while logged in, mirrors changes to the server (debounced, only what changed);
 *  - on logout, empties the browser cart so the next person on this device starts clean.
 */
export function CartSync() {
  const { data: user } = useMe();
  const userId = user?.id ?? null;
  const syncedFor = useRef<string | null>(null);
  const lastSent = useRef<Snapshot>(new Map());

  // Login merge / logout clear.
  useEffect(() => {
    if (user === undefined) return; // still loading
    if (!userId) {
      if (syncedFor.current) useCart.getState().clear();
      syncedFor.current = null;
      return;
    }
    if (syncedFor.current === userId) return;

    let cancelled = false;
    const local = useCart.getState().lines.map((l) => ({ medicineId: l.medicineId, qty: l.qty }));
    api<CartLine[]>("/cart", { method: "POST", body: { items: local } })
      .then((serverLines) => {
        if (cancelled) return;
        lastSent.current = snapshot(serverLines);
        syncedFor.current = userId;
        useCart.getState().replace(serverLines);
      })
      .catch(() => {
        // Not fatal: the browser cart still works and checkout re-validates everything.
      });
    return () => {
      cancelled = true;
    };
  }, [user, userId]);

  // Mirror later changes.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useCart.subscribe((state) => {
      if (!syncedFor.current) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const next = snapshot(state.lines);
        const changes: { medicineId: string; qty: number }[] = [];
        for (const [id, qty] of next) if (lastSent.current.get(id) !== qty) changes.push({ medicineId: id, qty });
        for (const id of lastSent.current.keys()) if (!next.has(id)) changes.push({ medicineId: id, qty: 0 });
        if (changes.length === 0) return;
        lastSent.current = next;
        void api("/cart", { method: "PATCH", body: { items: changes } }).catch(() => {});
      }, 600);
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  return null;
}
