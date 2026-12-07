"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MAX_QTY_PER_ITEM, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import type { MedicineCard } from "@/types/medicine";
import { QuantityStepper } from "./quantity-stepper";

export function ProductPurchase({ medicine }: { medicine: MedicineCard }) {
  const openCart = useUi((s) => s.setCartOpen);
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.lines.find((l) => l.medicineId === medicine.id)?.qty ?? 0);
  const [qty, setQty] = useState(1);
  const max = Math.max(1, Math.min(medicine.stock, MAX_QTY_PER_ITEM));

  if (medicine.stock <= 0) {
    return <p className="rounded-label bg-muted px-4 py-3 font-bold text-ink-soft">Out of stock. Check back soon.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={qty} max={max} onChange={setQty} label={`Quantity of ${medicine.name}`} />
        <Button
          size="lg"
          className="min-w-0 flex-1 sm:flex-none"
          onClick={() => {
            add(medicine, qty);
            toast.success(`Added ${qty} × ${medicine.name}`, {
              action: { label: "View cart", onClick: () => openCart(true) },
            });
          }}
        >
          <ShoppingBag aria-hidden /> Add to cart
        </Button>
      </div>
      {medicine.stock < 10 && <p className="text-sm font-bold text-rx">Only {medicine.stock} left in stock</p>}
      {inCart > 0 && (
        <p className="text-sm text-ink-soft">
          {inCart} already in your{" "}
          <Link href="/cart" className="font-bold text-chemist underline-offset-4 hover:underline">
            cart
          </Link>
        </p>
      )}
    </div>
  );
}
