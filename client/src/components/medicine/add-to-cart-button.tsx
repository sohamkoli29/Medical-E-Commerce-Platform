"use client";

import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import { MAX_QTY_PER_ITEM, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import type { MedicineCard } from "@/types/medicine";

/** "Add" on product cards; once the item is in the cart it becomes a quantity stepper. */
export function AddToCartButton({ medicine, className }: { medicine: MedicineCard; className?: string }) {
  const hydrated = useHydrated();
  const add = useCart((s) => s.add);
  const qty = useCart((s) => s.lines.find((l) => l.medicineId === medicine.id)?.qty ?? 0);
  const openCart = useUi((s) => s.setCartOpen);
  const max = Math.min(medicine.stock, MAX_QTY_PER_ITEM);

  if (medicine.stock <= 0) {
    return (
      <Button variant="outline" size="sm" disabled className={cn("w-full", className)}>
        Out of stock
      </Button>
    );
  }

  if (hydrated && qty > 0) {
    const { setQty, remove } = useCart.getState();
    return (
      <div className={cn("flex h-11 w-full items-center justify-between rounded-md bg-chemist text-white", className)} role="group" aria-label={`Quantity of ${medicine.name} in cart`}>
        <button
          type="button"
          className="grid h-full w-11 place-items-center rounded-l-md hover:bg-chemist-deep"
          onClick={() => (qty <= 1 ? remove(medicine.id) : setQty(medicine.id, qty - 1))}
          aria-label={qty <= 1 ? `Remove ${medicine.name} from cart` : "Decrease quantity"}
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output className="font-bold tabular-nums" aria-live="polite">{qty}</output>
        <button
          type="button"
          className="grid h-full w-11 place-items-center rounded-r-md hover:bg-chemist-deep disabled:opacity-50"
          onClick={() => setQty(medicine.id, qty + 1)}
          disabled={qty >= max}
          aria-label="Increase quantity"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      className={cn("w-full", className)}
      onClick={() => {
        add(medicine, 1);
        toast.success(`Added ${medicine.name}`, { action: { label: "View cart", onClick: () => openCart(true) } });
      }}
      aria-label={`Add ${medicine.name} to cart`}
    >
      Add
    </Button>
  );
}
