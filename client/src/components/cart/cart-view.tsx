"use client";

import { ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuantityStepper } from "@/components/medicine/quantity-stepper";
import { RxBadge } from "@/components/medicine/rx-badge";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatPrice } from "@/lib/utils";
import { MAX_QTY_PER_ITEM, selectSubtotal, useCart } from "@/store/cart";

/** Basic cart list. Phase 4 adds the drawer, server sync and checkout. */
export function CartView() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const subtotal = useCart(selectSubtotal);
  const { setQty, remove } = useCart.getState();

  if (!hydrated) {
    return <div className="h-40 animate-pulse rounded-label bg-muted" aria-busy />;
  }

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
      <ul className="divide-y divide-foil rounded-label border border-foil bg-card">
        {lines.map((l) => (
          <li key={l.medicineId} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
            <div className="foil relative size-20 shrink-0 rounded-md sm:size-24">
              <Image src={l.imageUrl} alt="" fill sizes="96px" className="object-contain p-2" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/medicines/${l.slug}`} className="font-bold hover:text-chemist">
                    {l.name}
                  </Link>
                  <p className="text-sm text-ink-soft">{l.strength}</p>
                  {l.requiresPrescription && <RxBadge className="mt-1" />}
                </div>
                <p className="shrink-0 font-display font-bold">{formatPrice(l.price * l.qty)}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <QuantityStepper
                  value={l.qty}
                  max={Math.min(l.stock, MAX_QTY_PER_ITEM)}
                  onChange={(q) => setQty(l.medicineId, q)}
                  label={`Quantity of ${l.name}`}
                />
                <Button variant="ghost" size="icon" onClick={() => remove(l.medicineId)} aria-label={`Remove ${l.name}`}>
                  <Trash2 className="size-5" aria-hidden />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-label border border-foil bg-card p-4">
        <span className="font-bold">Subtotal</span>
        <span className="font-display text-xl font-bold">{formatPrice(subtotal)}</span>
      </div>
      <p className="text-sm text-ink-soft">Checkout is added in the next update.</p>
    </div>
  );
}
