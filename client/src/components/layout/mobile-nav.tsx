"use client";

import { CircleUserRound, House, LayoutGrid, ShoppingCart, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import { selectCount, useCart } from "@/store/cart";

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (path: string) => boolean;
}

const items: Item[] = [
  { href: "/", label: "Home", icon: House, match: (p) => p === "/" },
  { href: "/medicines", label: "Categories", icon: LayoutGrid, match: (p) => p.startsWith("/medicines") },
  { href: "/cart", label: "Cart", icon: ShoppingCart, match: (p) => p.startsWith("/cart") || p.startsWith("/checkout") },
  { href: "/account", label: "Account", icon: CircleUserRound, match: (p) => p.startsWith("/account") || p.startsWith("/orders") },
];

/** Bottom tab bar for phones and small tablets (hidden from md up). */
export function MobileNav() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCart(selectCount);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-foil bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_-4px_rgb(24_33_47/0.12)] md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          const badge = href === "/cart" && hydrated && count > 0 ? count : 0;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold",
                  active ? "text-chemist" : "text-ink-soft",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.4 : 2} aria-hidden />
                {label}
                {badge > 0 && (
                  <span className="absolute top-1 left-1/2 ml-1.5 grid h-5 min-w-5 place-items-center rounded-pill bg-rx px-1 text-[0.6875rem] font-bold text-white tabular-nums">
                    <span className="sr-only">, </span>
                    {badge > 99 ? "99+" : badge}
                    <span className="sr-only"> items</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
