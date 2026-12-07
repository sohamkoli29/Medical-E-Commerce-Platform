"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/hooks/use-hydrated";
import { selectCount, useCart } from "@/store/cart";

export function CartLink() {
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const shown = hydrated ? count : 0;
  return (
    <Link
      href="/cart"
      className="tap relative grid place-items-center rounded-pill text-ink hover:bg-muted"
      aria-label={shown ? `Cart, ${shown} item${shown === 1 ? "" : "s"}` : "Cart, empty"}
    >
      <ShoppingBag className="size-6" aria-hidden />
      {shown > 0 && (
        <span className="absolute top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-pill bg-chemist px-1 text-xs font-bold text-white tabular-nums">
          {shown > 99 ? "99+" : shown}
        </span>
      )}
    </Link>
  );
}
