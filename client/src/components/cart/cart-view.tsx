"use client";

import { ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatPrice } from "@/lib/utils";
import { selectCount, selectSubtotal, useCart } from "@/store/cart";
import { CartLines, RxCartNotice } from "./cart-lines";

export function CartView() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const savings = lines.reduce((n, l) => n + Math.max(0, l.mrp - l.price) * l.qty, 0);

  if (!hydrated) return <div className="h-40 animate-pulse rounded-label bg-muted" aria-busy />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <ShoppingBag className="size-10 text-ink-soft" aria-hidden />
        <h1 className="text-display font-bold">Your cart is empty</h1>
        <p className="text-ink-soft">Add medicines from the shop and they&apos;ll appear here.</p>
        <Button asChild>
          <Link href="/medicines">Browse medicines</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-display font-bold">Your cart</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-4">
          {lines.some((l) => l.requiresPrescription) && <RxCartNotice />}
          <div className="rounded-label border border-foil bg-card">
            <CartLines lines={lines} />
          </div>
        </div>
        <aside className="flex flex-col gap-3 rounded-label border border-foil bg-card p-5 lg:sticky lg:top-24" aria-label="Order summary">
          <div className="flex justify-between">
            <span>Items ({count})</span>
            <span className="tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          {savings > 0 && (
            <div className="flex justify-between text-chemist">
              <span>You save on MRP</span>
              <span className="tabular-nums">{formatPrice(savings)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="flex items-center gap-1.5">
              <Truck className="size-4" aria-hidden /> Delivery
            </span>
            <span className="font-bold text-chemist">Free</span>
          </div>
          <div className="flex items-baseline justify-between border-t border-dashed border-foil-deep pt-3">
            <span className="font-bold">Total</span>
            <span className="font-display text-2xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <Button asChild size="lg" className="mt-1">
            <Link href="/checkout">Go to checkout</Link>
          </Button>
          <p className="text-xs text-ink-soft">Prices and stock are confirmed when you place the order.</p>
        </aside>
      </div>
    </div>
  );
}
