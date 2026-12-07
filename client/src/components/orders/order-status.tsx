import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

export const statusLabel: Record<OrderStatus, string> = {
  PENDING: "Awaiting payment",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const tone =
    status === "CANCELLED"
      ? "bg-muted text-ink-soft"
      : status === "DELIVERED"
        ? "bg-chemist text-white"
        : "bg-chemist-tint text-chemist-deep";
  return <span className={cn("inline-flex rounded-pill px-2.5 py-0.5 text-sm font-bold", tone)}>{statusLabel[status]}</span>;
}

const TRACK: OrderStatus[] = ["CONFIRMED", "SHIPPED", "DELIVERED"];

/** Progress through the delivery steps (a real sequence, so the steps are drawn in order). */
export function StatusTracker({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <p className="flex items-center gap-2 font-bold text-ink-soft">
        <X className="size-5" aria-hidden /> This order was cancelled.
      </p>
    );
  }
  const reached = TRACK.indexOf(status);
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Delivery progress">
      {TRACK.map((s, i) => {
        const done = i <= reached;
        return (
          <li key={s} className="flex flex-col gap-2" aria-current={i === reached ? "step" : undefined}>
            <span className={cn("h-1.5 rounded-pill", done ? "bg-chemist" : "bg-foil")} />
            <span className={cn("flex items-center gap-1.5 text-sm font-bold", done ? "text-ink" : "text-ink-soft")}>
              {done && <Check className="size-4 text-chemist" aria-hidden />}
              {statusLabel[s]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
