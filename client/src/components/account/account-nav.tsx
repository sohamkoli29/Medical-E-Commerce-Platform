"use client";

import { History, MapPin, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/account", label: "Profile", icon: UserRound },
  { href: "/account/history", label: "Medicine history", icon: History },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
];

/** Tabs that scroll sideways on phones; a vertical list beside the content on desktop. */
export function AccountNav() {
  const pathname = usePathname();
  const { data: me } = useMe();
  const items = me?.role === "ADMIN" ? [...links, { href: "/admin", label: "Admin panel", icon: ShieldCheck }] : links;

  return (
    <nav aria-label="Account" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex w-max gap-1 border-b border-foil lg:w-auto lg:flex-col lg:border-0">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "tap flex items-center gap-2 border-b-2 px-3 font-bold whitespace-nowrap lg:rounded-lg lg:border-b-0",
                  active
                    ? "border-chemist text-chemist lg:bg-chemist-tint"
                    : "border-transparent text-ink-soft hover:text-ink lg:hover:bg-muted",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
