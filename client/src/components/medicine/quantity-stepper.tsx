"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  className?: string;
}

export function QuantityStepper({ value, max, onChange, label, className }: Props) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center rounded-pill border border-input bg-card", className)}
    >
      <button
        type="button"
        className="tap grid place-items-center rounded-pill text-ink hover:bg-muted disabled:opacity-40"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <output className="min-w-8 text-center font-display text-lg font-bold tabular-nums" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="tap grid place-items-center rounded-pill text-ink hover:bg-muted disabled:opacity-40"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
