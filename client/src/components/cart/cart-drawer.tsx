"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { formatPrice } from "@/lib/utils";
import { selectCount, selectSubtotal, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { CartLines, RxCartNotice } from "./cart-lines";

export function CartDrawer() {
  const open = useUi((s) => s.cartOpen);
  const setOpen = useUi((s) => s.setCartOpen);
  const lines = useCart((s) => s.lines);
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent aria-describedby={undefined}>
        <div className="border-b border-foil px-5 py-4 pr-16">
          <SheetTitle className="font-display text-xl font-bold">
            Cart {count > 0 && <span className="font-sans text-base font-normal text-ink-soft">({count} items)</span>}
          </SheetTitle>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-3 p-5">
            <ShoppingBag className="size-8 text-ink-soft" aria-hidden />
            <p className="font-display text-lg font-bold">Your cart is empty</p>
            <SheetDescription className="text-ink-soft">Add medicines and they&apos;ll appear here.</SheetDescription>
            <Button asChild variant="outline" onClick={close}>
              <Link href="/medicines">Browse medicines</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <CartLines lines={lines} onNavigate={close} dense />
            </div>
            <div className="flex flex-col gap-3 border-t border-foil bg-card px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {lines.some((l) => l.requiresPrescription) && <RxCartNotice />}
              <div className="flex items-baseline justify-between">
                <span className="font-bold">Subtotal</span>
                <span className="font-display text-xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <Button asChild size="lg" onClick={close}>
                <Link href="/checkout">Go to checkout</Link>
              </Button>
              <Button asChild variant="ghost" onClick={close}>
                <Link href="/cart">View full cart</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
