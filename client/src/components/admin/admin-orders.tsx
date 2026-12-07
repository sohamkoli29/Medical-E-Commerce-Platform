"use client";

import { ChevronDown, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { formatAddress } from "@/components/address/address-form";
import { shortOrderId } from "@/components/orders/order-detail";
import { StatusPill, statusLabel } from "@/components/orders/order-status";
import { Button } from "@/components/ui/button";
import { useAdminOrders, useUpdateOrderStatus } from "@/hooks/use-admin";
import { ApiClientError } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import type { AdminOrder } from "@/types/admin";
import type { OrderStatus } from "@/types/order";
import { AdminPager } from "./admin-pager";

const FILTERS: (OrderStatus | "ALL")[] = ["ALL", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "PENDING"];

/** Verb shown on the button for each next status. */
const action: Record<OrderStatus, string> = {
  PENDING: "Mark pending",
  CONFIRMED: "Confirm",
  SHIPPED: "Mark shipped",
  DELIVERED: "Mark delivered",
  CANCELLED: "Cancel order",
};

function StatusActions({ order }: { order: AdminOrder }) {
  const update = useUpdateOrderStatus();
  const [confirmCancel, setConfirmCancel] = useState(false);
  if (order.nextStatuses.length === 0) return <span className="text-sm text-ink-soft">No further steps</span>;

  const run = (status: OrderStatus) =>
    update.mutate(
      { id: order.id, status },
      {
        onSuccess: () => {
          setConfirmCancel(false);
          toast.success(`Order #${shortOrderId(order.id)} is now ${statusLabel[status].toLowerCase()}`);
        },
        onError: (e) => toast.error(e instanceof ApiClientError ? e.message : "Couldn't update the order"),
      },
    );

  if (confirmCancel) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-rx-tint p-2" role="alert">
        <span className="px-1 text-sm font-bold">Cancel and return items to stock?</span>
        <Button variant="destructive" size="sm" disabled={update.isPending} onClick={() => run("CANCELLED")}>
          {update.isPending && <LoaderCircle className="animate-spin" aria-hidden />} Cancel order
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirmCancel(false)}>Keep it</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {order.nextStatuses.map((s) =>
        s === "CANCELLED" ? (
          <Button key={s} variant="ghost" size="sm" className="hover:text-rx" onClick={() => setConfirmCancel(true)}>
            {action[s]}
          </Button>
        ) : (
          <Button key={s} variant="secondary" size="sm" disabled={update.isPending} onClick={() => run(s)}>
            {update.isPending && <LoaderCircle className="animate-spin" aria-hidden />} {action[s]}
          </Button>
        ),
      )}
    </div>
  );
}

function OrderRow({ order }: { order: AdminOrder }) {
  const [open, setOpen] = useState(false);
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  const hasRx = order.items.some((i) => i.medicine.requiresPrescription);
  return (
    <li className="rounded-label border border-foil bg-card">
      <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <Link href={`/orders/${order.id}`} className="font-bold hover:text-chemist">#{shortOrderId(order.id)}</Link>
            <StatusPill status={order.status} />
            {hasRx && <span className="rounded-pill bg-rx px-2 py-0.5 text-xs font-bold text-white">Rx</span>}
          </p>
          <p className="text-sm text-ink-soft">
            {order.user.name} ({order.user.email})
          </p>
          <p className="text-sm text-ink-soft">
            {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}, {units}{" "}
            {units === 1 ? "item" : "items"}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
          <span className="font-display text-lg font-bold tabular-nums">{formatPrice(order.totalAmount)}</span>
          <StatusActions order={order} />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="tap flex items-center gap-1 rounded-lg px-2 text-sm font-bold text-ink-soft hover:bg-muted hover:text-ink"
          >
            Details <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        </div>
      </div>
      {open && (
        <div className="grid gap-4 border-t border-dashed border-foil-deep p-4 sm:grid-cols-2">
          <ul className="flex flex-col gap-1 text-[0.95rem]">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex justify-between gap-3">
                <span>
                  {i.medicine.name} <span className="text-ink-soft">× {i.quantity}</span>
                </span>
                <span className="tabular-nums">{formatPrice(i.priceAtPurchase * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="text-[0.95rem]">
            <p className="font-bold">{order.shippingAddress.fullName}</p>
            <p>{formatAddress(order.shippingAddress)}</p>
            <p className="text-ink-soft">{order.shippingAddress.phone}</p>
          </div>
        </div>
      )}
    </li>
  );
}

export function AdminOrders() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const raw = searchParams.get("status");
  const status = FILTERS.includes(raw as OrderStatus) ? (raw as OrderStatus) : "ALL";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const go = (next: { status?: OrderStatus | "ALL"; page?: number }) => {
    const p = new URLSearchParams();
    const s = next.status ?? status;
    if (s !== "ALL") p.set("status", s);
    const pg = next.page ?? 1;
    if (pg > 1) p.set("page", String(pg));
    router.replace(p.size ? `${pathname}?${p}` : pathname, { scroll: false });
  };

  const apiParams = new URLSearchParams({ page: String(page) });
  if (status !== "ALL") apiParams.set("status", status);
  const { data, isPending, isError, isFetching } = useAdminOrders(apiParams);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-display-sm font-bold">Orders</h1>
      <nav aria-label="Filter by status" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {FILTERS.map((f) => (
            <li key={f}>
              <button
                type="button"
                aria-pressed={status === f}
                onClick={() => go({ status: f })}
                className={cn(
                  "tap rounded-pill border px-4 text-sm font-bold whitespace-nowrap",
                  status === f ? "border-chemist bg-chemist text-white" : "border-input bg-card hover:bg-muted",
                )}
              >
                {f === "ALL" ? "All" : statusLabel[f]}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {isPending ? (
        <div className="h-96 animate-pulse rounded-label bg-muted" />
      ) : isError ? (
        <p className="text-rx" role="alert">Couldn&apos;t load orders. Refresh to try again.</p>
      ) : data.items.length === 0 ? (
        <div className="rounded-label border border-dashed border-foil-deep bg-card p-6">
          <p className="font-bold">No {status === "ALL" ? "" : statusLabel[status].toLowerCase() + " "}orders</p>
          <p className="text-ink-soft">Orders appear here as soon as customers place them.</p>
        </div>
      ) : (
        <div className={cn("flex flex-col gap-3 transition-opacity", isFetching && "opacity-60")} aria-busy={isFetching}>
          <p className="text-sm text-ink-soft">{data.meta.total} orders</p>
          <ul className="flex flex-col gap-3">
            {data.items.map((o) => <OrderRow key={o.id} order={o} />)}
          </ul>
          <AdminPager page={data.meta.page} totalPages={data.meta.totalPages} onPage={(p) => go({ page: p })} />
        </div>
      )}
    </div>
  );
}
