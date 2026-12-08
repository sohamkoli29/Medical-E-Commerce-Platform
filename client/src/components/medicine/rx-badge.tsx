import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

/** Red is reserved for this badge and for errors: it always means "needs a prescription". */
export function RxBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <span className={cn("inline-flex h-5 items-center rounded bg-rx px-1.5 text-[0.6875rem] font-bold text-white", className)} title="Prescription required">
        Rx<span className="sr-only"> prescription required</span>
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 rounded bg-rx-tint px-2 py-0.5 text-xs font-semibold text-rx", className)}>
      <FileText className="size-3.5" aria-hidden /> Prescription required
    </span>
  );
}
