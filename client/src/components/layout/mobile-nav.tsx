"use client";

import { CircleUserRound, House, Search, ShoppingBag, type LucideIcon } from "lucide-react";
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
  { href: "/medicines", label: "Shop", icon: Search, match: (p) => p.startsWith("/medicines") },
  { href: "/cart", label: "Cart", icon: ShoppingBag, match: (p) => p.startsWith("/cart") || p.startsWith("/checkout") },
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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-foil bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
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
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-bold",
                  active ? "text-chemist" : "text-ink-soft",
                )}
              >
                <span className={cn("grid h-7 w-12 place-items-center rounded-pill", active && "bg-chemist-tint")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
                {badge > 0 && (
                  <span className="absolute top-1.5 left-1/2 ml-2 grid h-5 min-w-5 place-items-center rounded-pill bg-chemist px-1 text-[0.7rem] text-white tabular-nums">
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
