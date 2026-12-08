"use client";

import { ClipboardList, LoaderCircle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "@/components/medicine/product-image";
import { AddToCartButton } from "@/components/medicine/add-to-cart-button";
import { RxBadge } from "@/components/medicine/rx-badge";
import { shortOrderId } from "@/components/orders/order-detail";
import { StatusPill } from "@/components/orders/order-status";
import { Button } from "@/components/ui/button";
import { useMedicineHistory, useOrderTimeline, useReorder } from "@/hooks/use-account";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types/order";

const dateFmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString("en-IN", opts);

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <dt className="order-2 text-sm text-ink-soft">{label}</dt>
      <dd className="order-1 font-display text-2xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function FrequentlyBought() {
  const { data, isPending, isError } = useMedicineHistory();
  if (isPending) return <div className="h-48 animate-pulse rounded-label bg-muted" />;
  if (isError || !data) return <p className="text-rx">Couldn&apos;t load your summary.</p>;

  return (
    <>
      <dl className="grid grid-cols-3 gap-4 rounded-label border border-foil bg-card p-4 sm:p-5">
        <Stat value={String(data.stats.orders)} label={data.stats.orders === 1 ? "order" : "orders"} />
        <Stat value={String(data.stats.distinctMedicines)} label="medicines" />
        <Stat value={formatPrice(data.stats.totalSpent)} label="spent" />
      </dl>

      {data.frequentlyBought.length > 0 && (
        <section aria-labelledby="frequent">
          <h2 id="frequent" className="mb-1 text-xl font-bold">Frequently bought</h2>
          <p className="mb-4 text-sm text-ink-soft">Ranked by how many of your orders included each medicine.</p>
          <ul className="divide-y divide-foil rounded-label border border-foil bg-card">
            {data.frequentlyBought.map(({ medicine: m, timesOrdered, totalUnits, lastOrderedAt }) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap sm:p-4">
                <div className="relative size-14 shrink-0 rounded-md border border-foil bg-card p-1">
                  <ProductImage name={m.name} strength={m.strength} imageUrl={m.imageUrl} brand={m.brand} dosageForm={m.dosageForm} />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/medicines/${m.slug}`} className="-my-3 flex min-h-11 items-center font-bold hover:text-chemist">
                    {m.name}
                  </Link>
                  <p className="text-sm text-ink-soft">
                    In {timesOrdered} {timesOrdered === 1 ? "order" : "orders"}, {totalUnits}{" "}
                    {totalUnits === 1 ? "pack" : "packs"} in total. Last bought{" "}
                    {dateFmt(lastOrderedAt, { day: "numeric", month: "short" })}.
                  </p>
                  {m.requiresPrescription && <RxBadge className="mt-1" />}
                </div>
                <div className="w-full sm:w-32">
                  <AddToCartButton medicine={m} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function TimelineEntry({ order }: { order: Order }) {
  const reorder = useReorder();
  const shown = order.items.slice(0, 4);
  const more = order.items.length - shown.length;
  return (
    <li className="relative pb-6 pl-8 last:pb-0">
      {/* rail and marker */}
      <span aria-hidden className="absolute top-2 bottom-0 left-[7px] w-0.5 bg-foil [li:last-child>&]:hidden" />
      <span
        aria-hidden
        className={`absolute top-1.5 left-0 size-4 rounded-pill border-[3px] border-chalk ${order.status === "CANCELLED" ? "bg-foil-deep" : "bg-chemist"} ring-1 ring-foil`}
      />
      <article className="flex flex-col gap-3 rounded-label border border-foil bg-card p-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-sans text-base font-bold">
              <time dateTime={order.createdAt}>{dateFmt(order.createdAt, { weekday: "short", day: "numeric", month: "short" })}</time>
            </h3>
            <p className="text-sm text-ink-soft">Order #{shortOrderId(order.id)}</p>
          </div>
          <StatusPill status={order.status} />
        </header>
        <ul className="flex flex-col gap-1">
          {shown.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 text-[0.95rem]">
              <span className="min-w-0">
                {i.medicine.name} <span className="text-ink-soft">× {i.quantity}</span>
              </span>
              <span className="shrink-0 text-ink-soft tabular-nums">{formatPrice(i.priceAtPurchase * i.quantity)}</span>
            </li>
          ))}
          {more > 0 && <li className="text-sm text-ink-soft">and {more} more</li>}
        </ul>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-foil-deep pt-3">
          <span className="font-display text-lg font-bold tabular-nums">{formatPrice(order.totalAmount)}</span>
          <div className="flex gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href={`/orders/${order.id}`}>View details</Link>
            </Button>
            <Button variant="secondary" size="sm" disabled={reorder.isPending} onClick={() => reorder.mutate(order.id)}>
              {reorder.isPending ? <LoaderCircle className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />}
              Reorder
            </Button>
          </div>
        </footer>
      </article>
    </li>
  );
}

function groupByMonth(orders: Order[]) {
  const groups = new Map<string, Order[]>();
  for (const o of orders) {
    const key = dateFmt(o.createdAt, { month: "long", year: "numeric" });
    groups.set(key, [...(groups.get(key) ?? []), o]);
  }
  return [...groups.entries()];
}

function Timeline() {
  const { data, isPending, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useOrderTimeline();

  if (isPending) return <div className="h-64 animate-pulse rounded-label bg-muted" />;
  if (isError) {
    return (
      <div className="flex flex-col items-start gap-3" role="alert">
        <p className="text-rx">Couldn&apos;t load your orders.</p>
        <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
      </div>
    );
  }

  const orders = data.pages.flatMap((p) => p.items);
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-label border border-dashed border-foil-deep bg-card p-6">
        <ClipboardList className="size-8 text-ink-soft" aria-hidden />
        <p className="font-display text-xl font-bold">No orders yet</p>
        <p className="text-ink-soft">Medicines you order will show up here, so you can reorder them in one tap.</p>
        <Button asChild>
          <Link href="/medicines">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {groupByMonth(orders).map(([month, list]) => (
        <section key={month} aria-label={month}>
          <h3 className="mb-3 font-display text-lg font-semibold text-ink-soft">{month}</h3>
          <ol>
            {list.map((o) => (
              <TimelineEntry key={o.id} order={o} />
            ))}
          </ol>
        </section>
      ))}
      {hasNextPage && (
        <Button variant="outline" className="self-start" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
          {isFetchingNextPage && <LoaderCircle className="animate-spin" aria-hidden />}
          Show older orders
        </Button>
      )}
    </div>
  );
}

export function MedicineHistoryView() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-display-sm font-bold">Medicine history</h1>
        <p className="text-ink-soft">Everything you&apos;ve ordered, newest first. Cancelled orders aren&apos;t counted in the summary.</p>
      </div>
      <FrequentlyBought />
      <section aria-labelledby="timeline">
        <h2 id="timeline" className="mb-4 text-xl font-bold">Order timeline</h2>
        <Timeline />
      </section>
    </div>
  );
}
