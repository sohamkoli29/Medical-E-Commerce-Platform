"use client";

import { ShoppingCart } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { selectCount, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";

/** Header cart button: opens the cart drawer. */
export function CartLink() {
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const setOpen = useUi((s) => s.setCartOpen);
  const shown = hydrated ? count : 0;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="tap relative flex items-center gap-2 rounded-md px-2 font-semibold text-ink hover:bg-muted"
      aria-label={shown ? `Open cart, ${shown} item${shown === 1 ? "" : "s"}` : "Open cart, empty"}
      aria-haspopup="dialog"
    >
      <span className="relative">
        <ShoppingCart className="size-6" aria-hidden />
        {shown > 0 && (
          <span className="absolute -top-2 -right-2.5 grid h-5 min-w-5 place-items-center rounded-pill bg-rx px-1 text-[0.6875rem] font-bold text-white tabular-nums">
            {shown > 99 ? "99+" : shown}
          </span>
        )}
      </span>
      <span className="hidden lg:inline">Cart</span>
    </button>
  );
}
