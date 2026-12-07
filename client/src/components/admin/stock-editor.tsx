"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSetStock } from "@/hooks/use-admin";
import { ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { LOW_STOCK } from "@/types/admin";

/** Inline stock field: type a number and press Enter or the tick to save. */
export function StockEditor({ id, name, stock }: { id: string; name: string; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [lastStock, setLastStock] = useState(stock);
  const save = useSetStock();

  // Follow server updates (e.g. after an order) unless the admin is mid-edit.
  if (stock !== lastStock) {
    setLastStock(stock);
    setValue(String(stock));
  }

  const parsed = Number(value);
  const valid = value.trim() !== "" && Number.isInteger(parsed) && parsed >= 0 && parsed <= 100000;
  const dirty = valid && parsed !== stock;

  const submit = () => {
    if (!dirty) return;
    save.mutate(
      { id, stock: parsed },
      {
        onSuccess: () => toast.success(`Stock for ${name} set to ${parsed}`),
        onError: (e) => toast.error(e instanceof ApiClientError ? e.message : "Couldn't update stock"),
      },
    );
  };

  return (
    <form
      className="flex items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className="sr-only" htmlFor={`stock-${id}`}>
        Stock for {name}
      </label>
      <input
        id={`stock-${id}`}
        type="number"
        inputMode="numeric"
        min={0}
        max={100000}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={!valid}
        className={cn(
          "h-11 w-20 rounded-lg border bg-card px-2 text-right tabular-nums focus-visible:border-chemist focus-visible:outline-none",
          !valid ? "border-rx" : stock === 0 ? "border-rx/50 text-rx" : stock < LOW_STOCK ? "border-calamine" : "border-input",
        )}
      />
      <button
        type="submit"
        disabled={!dirty || save.isPending}
        className="tap grid place-items-center rounded-lg text-chemist hover:bg-chemist-tint disabled:invisible"
        aria-label={`Save stock for ${name}`}
      >
        {save.isPending ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <Check className="size-5" aria-hidden />}
      </button>
    </form>
  );
}
