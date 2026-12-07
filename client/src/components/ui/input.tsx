import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // 16px+ text stops iOS from zooming into the field on focus.
        "h-12 w-full min-w-0 rounded-lg border border-input bg-card px-3.5 text-body text-ink placeholder:text-ink-soft/70 transition-[border-color,box-shadow]",
        "focus-visible:border-chemist focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-chemist/20",
        "aria-invalid:border-rx aria-invalid:ring-rx/15 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
