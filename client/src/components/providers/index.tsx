"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { QueryProvider } from "./query-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "!rounded-label !border-foil !bg-card !text-ink !font-sans",
            error: "!border-rx/40",
          },
        }}
      />
    </QueryProvider>
  );
}
