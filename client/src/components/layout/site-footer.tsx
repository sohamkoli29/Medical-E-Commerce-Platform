import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-foil bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:justify-between lg:px-8">
        <div className="flex max-w-md flex-col gap-2">
          <p className="font-display text-lg font-bold">{site.name}</p>
          <p className="text-sm text-ink-soft">
            Product information on this site is for general reference only. It isn&apos;t a substitute for advice from
            a doctor or pharmacist. Always read the label, and see a doctor if symptoms are severe or don&apos;t improve.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-1 text-sm">
          <Link href="/medicines" className="py-1.5 hover:text-chemist">All medicines</Link>
          <Link href="/account" className="py-1.5 hover:text-chemist">Your account</Link>
          <Link href="/cart" className="py-1.5 hover:text-chemist">Cart</Link>
        </nav>
      </div>
      <p className="mx-auto w-full max-w-6xl px-4 pb-8 text-xs text-ink-soft sm:px-6 lg:px-8">
        A demo store built for an internship project. Brands are fictional and no real orders are fulfilled.
      </p>
    </footer>
  );
}
