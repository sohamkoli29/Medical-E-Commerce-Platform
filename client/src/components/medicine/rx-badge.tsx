import { cn } from "@/lib/utils";

/** Red is reserved for this badge and for errors: it always means "needs a prescription". */
export function RxBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill bg-rx px-2 py-0.5 text-xs font-bold text-white",
        className,
      )}
      title="Prescription required"
    >
      <span aria-hidden className="font-display">
        Rx
      </span>
      <span className={compact ? "sr-only" : undefined}>Prescription required</span>
    </span>
  );
}
