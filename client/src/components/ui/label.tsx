import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

function Label({ className, ...props }: ComponentProps<"label">) {
  return <label data-slot="label" className={cn("text-[0.95rem] font-bold text-ink", className)} {...props} />;
}

export { Label };
