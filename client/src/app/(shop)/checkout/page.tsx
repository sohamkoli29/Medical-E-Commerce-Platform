import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = { title: "Checkout" };

// Protected by src/proxy.ts (signed-out visitors go to /login?next=/checkout).
export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <CheckoutView />
    </main>
  );
}
