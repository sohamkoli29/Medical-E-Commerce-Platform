import type { Metadata } from "next";
import { AccountSummary } from "@/components/account/account-summary";

export const metadata: Metadata = { title: "Your account" };

// Protected by src/proxy.ts. Phase 5 turns this into the full profile,
// addresses and medicine history area.
export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <AccountSummary />
    </main>
  );
}
