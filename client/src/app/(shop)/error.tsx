"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ShopError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-display font-bold">The shop didn&apos;t load</h1>
      <p className="max-w-xl text-ink-soft">
        We couldn&apos;t reach the catalogue. Check your connection, then try again.
      </p>
      <Button onClick={reset}>
        <RotateCw aria-hidden /> Try again
      </Button>
    </main>
  );
}
