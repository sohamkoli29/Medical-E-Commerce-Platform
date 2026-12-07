"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { dosageFormLabel } from "@/components/medicine/dosage-form";
import { Button } from "@/components/ui/button";
import { useAdminMedicines, useDeleteMedicine } from "@/hooks/use-admin";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiClientError } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import type { AdminMedicine } from "@/types/admin";
import { AdminPager } from "./admin-pager";
import { StockEditor } from "./stock-editor";

const STOCK_FILTERS = [
  { value: "all", label: "All" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
] as const;

function DeleteButton({ medicine }: { medicine: AdminMedicine }) {
  const [confirming, setConfirming] = useState(false);
  const del = useDeleteMedicine();
  if (medicine.timesOrdered > 0) {
    return (
      <Button variant="ghost" size="icon" disabled title="In past orders. Set stock to 0 instead." aria-label={`${medicine.name} can't be deleted because it's in past orders`}>
        <Trash2 className="size-4" aria-hidden />
      </Button>
    );
  }
  if (confirming) {
    return (
      <span className="flex items-center gap-1">
        <Button
          variant="destructive"
          size="sm"
          disabled={del.isPending}
          onClick={() =>
            del.mutate(medicine.id, {
              onSuccess: () => toast.success(`Deleted ${medicine.name}`),
              onError: (e) => {
                setConfirming(false);
                toast.error(e instanceof ApiClientError ? e.message : "Couldn't delete it");
              },
            })
          }
        >
          Delete
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
          Keep
        </Button>
      </span>
    );
  }
  return (
    <Button variant="ghost" size="icon" onClick={() => setConfirming(true)} aria-label={`Delete ${medicine.name}`} className="hover:text-rx">
      <Trash2 className="size-4" aria-hidden />
    </Button>
  );
}

export function AdminMedicines() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [term, setTerm] = useState(searchParams.get("q") ?? "");
  const debounced = useDebouncedValue(term.trim(), 300);
  const stock = searchParams.get("stock") ?? "all";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const setParams = (next: Record<string, string | undefined>) => {
    const p = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(next)) {
      if (v === undefined || v === "" || (k === "stock" && v === "all") || (k === "page" && v === "1")) p.delete(k);
      else p.set(k, v);
    }
    router.replace(p.size ? `${pathname}?${p}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (debounced !== (searchParams.get("q") ?? "")) setParams({ q: debounced, page: "1" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run only when the debounced term changes
  }, [debounced]);

  const apiParams = new URLSearchParams({ page: String(page), stock });
  if (debounced) apiParams.set("q", debounced);
  const { data, isPending, isError, isFetching } = useAdminMedicines(apiParams);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-display-sm font-bold">Medicines</h1>
        <Button asChild>
          <Link href="/admin/medicines/new">
            <Plus aria-hidden /> Add medicine
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-med-search" className="sr-only">Search by name or brand</label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            id="admin-med-search"
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search by name or brand"
            className="h-12 w-full rounded-lg border border-input bg-card pr-3 pl-11 text-body focus-visible:border-chemist focus-visible:outline-none"
          />
        </div>
        <div className="flex shrink-0 gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Filter by stock">
          {STOCK_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={stock === f.value}
              onClick={() => setParams({ stock: f.value, page: "1" })}
              className={cn(
                "tap flex-1 rounded-md px-3 text-sm font-bold whitespace-nowrap",
                stock === f.value ? "bg-card text-chemist shadow-sm" : "text-ink-soft hover:text-ink",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {isPending ? (
        <div className="h-96 animate-pulse rounded-label bg-muted" />
      ) : isError ? (
        <p className="text-rx" role="alert">Couldn&apos;t load medicines. Refresh to try again.</p>
      ) : data.items.length === 0 ? (
        <div className="rounded-label border border-dashed border-foil-deep bg-card p-6">
          <p className="font-bold">No medicines match</p>
          <p className="text-ink-soft">Clear the search or change the stock filter.</p>
        </div>
      ) : (
        <div className={cn("flex flex-col gap-4 transition-opacity", isFetching && "opacity-60")} aria-busy={isFetching}>
          <p className="text-sm text-ink-soft">{data.meta.total} medicines</p>

          {/* Cards below lg, a table from lg up. */}
          <ul className="flex flex-col gap-3 lg:hidden">
            {data.items.map((m) => (
              <li key={m.id} className="flex flex-col gap-3 rounded-label border border-foil bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold">{m.name}</p>
                    <p className="text-sm text-ink-soft">
                      {m.brand}, {m.category.name}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5 text-xs font-bold">
                      {m.requiresPrescription && <span className="rounded-pill bg-rx px-2 py-0.5 text-white">Rx</span>}
                      {m.isFeatured && <span className="rounded-pill bg-chemist-tint px-2 py-0.5 text-chemist-deep">Featured</span>}
                    </div>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="font-bold tabular-nums">{formatPrice(m.price)}</span>
                    <span className="block text-sm text-ink-soft line-through">{formatPrice(m.mrp)}</span>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-dashed border-foil-deep pt-3">
                  <StockEditor id={m.id} name={m.name} stock={m.stock} />
                  <div className="flex items-center">
                    <Button asChild variant="ghost" size="icon">
                      <Link href={`/admin/medicines/${m.id}`} aria-label={`Edit ${m.name}`}>
                        <Pencil className="size-4" aria-hidden />
                      </Link>
                    </Button>
                    <DeleteButton medicine={m} />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-label border border-foil bg-card lg:block">
            <table className="w-full text-left text-[0.95rem]">
              <thead className="border-b border-foil bg-muted/60 text-sm text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">Medicine</th>
                  <th scope="col" className="px-4 py-3 font-bold">Category</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">Price</th>
                  <th scope="col" className="px-4 py-3 font-bold">Stock</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foil">
                {data.items.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5">
                      <p className="font-bold">
                        {m.name}
                        {m.requiresPrescription && <span className="ml-2 rounded-pill bg-rx px-2 py-0.5 text-xs text-white">Rx</span>}
                      </p>
                      <p className="text-sm text-ink-soft">
                        {m.brand}, {m.strength}, {dosageFormLabel[m.dosageForm]}
                      </p>
                    </td>
                    <td className="px-4 py-2.5">{m.category.name}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      {formatPrice(m.price)}
                      <span className="block text-sm text-ink-soft line-through">{formatPrice(m.mrp)}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <StockEditor id={m.id} name={m.name} stock={m.stock} />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end">
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/admin/medicines/${m.id}`} aria-label={`Edit ${m.name}`}>
                            <Pencil className="size-4" aria-hidden />
                          </Link>
                        </Button>
                        <DeleteButton medicine={m} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPager page={data.meta.page} totalPages={data.meta.totalPages} onPage={(p) => setParams({ page: String(p) })} />
        </div>
      )}
    </div>
  );
}
