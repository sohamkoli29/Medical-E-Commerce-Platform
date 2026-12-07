"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartSync } from "@/components/cart/cart-sync";
import { QueryProvider } from "./query-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      {children}
      <CartSync />
      <CartDrawer />
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "!rounded-label !border-foil !bg-card !text-ink !font-sans",
            error: "!border-rx/40",
            actionButton: "!bg-chemist !text-white !font-bold",
          },
        }}
      />
    </QueryProvider>
  );
}
