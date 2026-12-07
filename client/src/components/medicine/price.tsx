import { cn, formatPrice } from "@/lib/utils";

export function Price({ price, mrp, size = "md", className }: { price: number; mrp: number; size?: "md" | "lg"; className?: string }) {
  const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className={cn("font-display font-bold text-ink", size === "lg" ? "text-display-sm" : "text-lg")}>
        {formatPrice(price)}
      </span>
      {off > 0 && (
        <>
          <span className="text-sm text-ink-soft line-through">
            <span className="sr-only">MRP </span>
            {formatPrice(mrp)}
          </span>
          <span className="text-sm font-bold text-chemist">{off}% off</span>
        </>
      )}
    </div>
  );
}
