import { cn, formatPrice } from "@/lib/utils";

export function discountPct(price: number, mrp: number) {
  return mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
}

/** Marketplace price block: MRP struck through with the discount, then the selling price. */
export function Price({ price, mrp, size = "md", className }: { price: number; mrp: number; size?: "md" | "lg"; className?: string }) {
  const off = discountPct(price, mrp);
  return (
    <div className={cn("flex flex-col", className)}>
      {off > 0 && (
        <p className={cn("flex flex-wrap items-baseline gap-x-1.5", size === "lg" ? "text-sm" : "text-xs")}>
          <span className="text-ink-soft">
            MRP <span className="line-through">{formatPrice(mrp)}</span>
          </span>
          <span className="font-semibold text-save">{off}% off</span>
        </p>
      )}
      <p className={cn("font-bold text-ink tabular-nums", size === "lg" ? "text-2xl" : "text-base")}>
        {off === 0 && <span className="mr-1 text-xs font-normal text-ink-soft">MRP</span>}
        {formatPrice(price)}
      </p>
    </div>
  );
}
