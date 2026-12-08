"use client";

import { MapPin, ShoppingCart, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { MAX_QTY_PER_ITEM, useCart } from "@/store/cart";
import { usePrefs } from "@/store/prefs";
import { useUi } from "@/store/ui";
import type { MedicineCard } from "@/types/medicine";
import { packSize } from "./pack-size";
import { Price } from "./price";

/** The sticky buy box on the product page. */
export function ProductPurchase({ medicine }: { medicine: MedicineCard }) {
  const hydrated = useHydrated();
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.lines.find((l) => l.medicineId === medicine.id)?.qty ?? 0);
  const openCart = useUi((s) => s.setCartOpen);
  const pincode = usePrefs((s) => s.pincode);
  const [qty, setQty] = useState(1);
  const max = Math.max(1, Math.min(medicine.stock, MAX_QTY_PER_ITEM));
  const out = medicine.stock <= 0;

  return (
    <div className="flex flex-col gap-4 rounded-label border border-foil bg-card p-4 sm:p-5">
      <div>
        <Price price={medicine.price} mrp={medicine.mrp} size="lg" />
        <p className="text-xs text-ink-soft">Inclusive of all taxes</p>
      </div>

      {out ? (
        <p className="rounded-md bg-muted px-3 py-3 font-semibold text-ink-soft">Out of stock. Check back soon.</p>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="qty" className="text-sm font-semibold">
              Quantity <span className="font-normal text-ink-soft">({packSize(medicine.dosageForm, medicine.strength)} each)</span>
            </label>
            <select
              id="qty"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="h-11 rounded-md border border-foil-deep bg-card px-3 font-semibold focus-visible:border-chemist focus-visible:outline-none"
            >
              {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              add(medicine, qty);
              toast.success(`Added ${qty} × ${medicine.name}`, { action: { label: "View cart", onClick: () => openCart(true) } });
            }}
          >
            <ShoppingCart aria-hidden /> Add to cart
          </Button>
          {medicine.stock < 10 && <p className="text-sm font-semibold text-offer">Hurry, only {medicine.stock} left</p>}
          {hydrated && inCart > 0 && (
            <p className="text-sm text-ink-soft">
              {inCart} in your{" "}
              <button type="button" onClick={() => openCart(true)} className="font-semibold text-chemist hover:underline">
                cart
              </button>
            </p>
          )}
        </>
      )}

      <ul className="flex flex-col gap-2 border-t border-foil pt-4 text-sm">
        <li className="flex items-start gap-2">
          <Truck className="mt-0.5 size-4 shrink-0 text-save" aria-hidden />
          <span>
            <span className="font-semibold">Free delivery</span> on this order
          </span>
        </li>
        <li className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-ink-soft" aria-hidden />
          <span className="text-ink-soft">
            {hydrated && pincode ? `Delivering to ${pincode}` : "Set your pincode in the header to check delivery"}
          </span>
        </li>
      </ul>
    </div>
  );
}
