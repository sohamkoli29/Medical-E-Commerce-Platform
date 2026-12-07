"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { statusLabel } from "@/components/orders/order-status";
import { Button } from "@/components/ui/button";
import { useAdminSummary } from "@/hooks/use-admin";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export function AdminOverview() {
  const { data, isPending, isError, refetch } = useAdminSummary();
  if (isPending) return <div className="h-72 animate-pulse rounded-label bg-muted" />;
  if (isError || !data) {
    return (
      <div className="flex flex-col items-start gap-3" role="alert">
        <p className="text-rx">Couldn&apos;t load the overview.</p>
        <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
      </div>
    );
  }

  const figures = [
    { label: "Revenue (excl. cancelled)", value: formatPrice(data.revenue) },
    { label: "Orders", value: String(data.orders) },
    { label: "Orders today", value: String(data.ordersToday) },
    { label: "Customers", value: String(data.customers) },
  ];
  const toShip = data.statusCounts.CONFIRMED ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-display-sm font-bold">Overview</h1>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-label border border-foil bg-foil lg:grid-cols-4">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col bg-card p-4">
            <dt className="order-2 text-sm text-ink-soft">{f.label}</dt>
            <dd className="order-1 font-display text-2xl font-bold tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="pipeline" className="rounded-label border border-foil bg-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 id="pipeline" className="text-lg font-bold">Orders by status</h2>
            {toShip > 0 && (
              <Button asChild size="sm" variant="secondary">
                <Link href="/admin/orders?status=CONFIRMED">{toShip} to ship</Link>
              </Button>
            )}
          </div>
          <ul className="divide-y divide-foil">
            {STATUSES.map((s) => (
              <li key={s}>
                <Link href={`/admin/orders?status=${s}`} className="flex min-h-11 items-center justify-between hover:text-chemist">
                  <span>{statusLabel[s]}</span>
                  <span className="font-bold tabular-nums">{data.statusCounts[s] ?? 0}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stock" className="rounded-label border border-foil bg-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 id="stock" className="text-lg font-bold">Stock to watch</h2>
            <span className="text-sm text-ink-soft">
              {data.outOfStock} out, {data.lowStock} low
            </span>
          </div>
          {data.lowStockItems.length === 0 ? (
            <p className="text-ink-soft">Every medicine has 10 or more in stock.</p>
          ) : (
            <ul className="divide-y divide-foil">
              {data.lowStockItems.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/medicines/${m.id}`} className="flex min-h-11 items-center justify-between gap-3 hover:text-chemist">
                    <span className="min-w-0 truncate">
                      {m.name} <span className="text-ink-soft">{m.strength}</span>
                    </span>
                    <span className={`flex shrink-0 items-center gap-1 font-bold ${m.stock === 0 ? "text-rx" : ""}`}>
                      {m.stock === 0 && <TriangleAlert className="size-4" aria-hidden />}
                      {m.stock === 0 ? "Out" : `${m.stock} left`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
