import type { ReactNode } from "react";
import { AccountGuard } from "@/components/account/account-guard";
import { AccountNav } from "@/components/account/account-nav";

// Every /account page is protected by src/proxy.ts.
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 pt-8 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:pt-12">
      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <p className="font-display text-display-sm font-bold">Your account</p>
        <AccountNav />
      </div>
      <div className="min-w-0">
        <AccountGuard>{children}</AccountGuard>
      </div>
    </main>
  );
}
