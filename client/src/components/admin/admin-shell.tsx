"use client";

import { ClipboardList, LayoutDashboard, Pill } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useMe } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/medicines", label: "Medicines", icon: Pill, exact: false },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList, exact: false },
];

/** Admin chrome + a client-side role check. The API enforces the role on every request regardless. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, isPending } = useMe();

  useEffect(() => {
    if (isPending) return;
    if (me === null) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (me && me.role !== "ADMIN") router.replace("/account");
  }, [isPending, me, pathname, router]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-xl font-bold">
          Admin <span className="font-sans text-base font-normal text-ink-soft">signed in as {me?.name ?? "…"}</span>
        </p>
        <nav aria-label="Admin" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-1 rounded-lg bg-muted p-1">
            {links.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "tap flex items-center gap-2 rounded-md px-3 text-sm font-bold whitespace-nowrap",
                      active ? "bg-card text-chemist shadow-sm" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    <Icon className="size-4" aria-hidden /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      {me?.role === "ADMIN" ? children : <div className="h-64 animate-pulse rounded-label bg-muted" aria-busy />}
    </main>
  );
}
