"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import type { MedicineCard } from "@/types/medicine";

/** Compact "Add" used on listing cards. */
export function AddToCartButton({ medicine, className }: { medicine: MedicineCard; className?: string }) {
  const add = useCart((s) => s.add);
  const openCart = useUi((s) => s.setCartOpen);
  const [justAdded, setJustAdded] = useState(false);

  if (medicine.stock <= 0) {
    return (
      <Button variant="outline" size="sm" disabled className={cn("w-full", className)}>
        Out of stock
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      className={cn("w-full", className)}
      onClick={() => {
        add(medicine, 1);
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1500);
        toast.success(`Added ${medicine.name} to cart`, {
          action: { label: "View cart", onClick: () => openCart(true) },
        });
      }}
      aria-label={`Add ${medicine.name} to cart`}
    >
      {justAdded ? <Check aria-hidden /> : <Plus aria-hidden />}
      {justAdded ? "Added" : "Add"}
    </Button>
  );
}
