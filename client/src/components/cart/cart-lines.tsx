"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "@/components/medicine/product-image";
import { QuantityStepper } from "@/components/medicine/quantity-stepper";
import { RxBadge } from "@/components/medicine/rx-badge";
import { formatPrice } from "@/lib/utils";
import { MAX_QTY_PER_ITEM, useCart, type CartLine } from "@/store/cart";

export function CartLines({ lines, onNavigate, dense = false }: { lines: CartLine[]; onNavigate?: () => void; dense?: boolean }) {
  const { setQty, remove } = useCart.getState();
  return (
    <ul className="divide-y divide-foil">
      {lines.map((l) => (
        <li key={l.medicineId} className={dense ? "flex gap-3 py-3" : "flex gap-3 p-3 sm:gap-4 sm:p-4"}>
          <div className="relative size-18 shrink-0 rounded-md border border-foil bg-card p-1 sm:size-20">
            <ProductImage name={l.name} strength={l.strength} imageUrl={l.imageUrl} rx={l.requiresPrescription} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link href={`/medicines/${l.slug}`} onClick={onNavigate} className="font-bold leading-snug hover:text-chemist">
                  {l.name}
                </Link>
                <p className="text-sm text-ink-soft">
                  {l.strength} <span aria-hidden>/</span> {formatPrice(l.price)} each
                </p>
                {l.requiresPrescription && <RxBadge className="mt-1" />}
              </div>
              <p className="shrink-0 font-display font-bold tabular-nums">{formatPrice(l.price * l.qty)}</p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <QuantityStepper
                value={l.qty}
                max={Math.min(l.stock, MAX_QTY_PER_ITEM)}
                onChange={(q) => setQty(l.medicineId, q)}
                label={`Quantity of ${l.name}`}
              />
              <button
                type="button"
                onClick={() => remove(l.medicineId)}
                className="tap flex items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-ink-soft hover:bg-muted hover:text-rx"
                aria-label={`Remove ${l.name}`}
              >
                <Trash2 className="size-4" aria-hidden /> <span className="hidden sm:inline">Remove</span>
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RxCartNotice() {
  return (
    <div className="rounded-label border border-rx/30 bg-rx-tint p-3.5 text-sm" role="note">
      <p className="font-bold text-rx">Your cart has prescription medicines</p>
      <p className="mt-0.5 text-ink">
        Keep a valid prescription ready; it may be checked on delivery. Uploading a prescription at checkout is coming
        soon.
      </p>
    </div>
  );
}
