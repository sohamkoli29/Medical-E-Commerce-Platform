import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-sans font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-chemist-deep",
        secondary: "border border-chemist/40 bg-card text-chemist hover:bg-chemist-tint",
        outline: "border border-input bg-card text-ink hover:bg-muted",
        ghost: "text-ink hover:bg-muted",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        link: "text-chemist underline-offset-4 hover:underline",
      },
      size: {
        // Every size meets the 44 px touch target.
        default: "h-11 rounded-md px-5 text-[0.9375rem]",
        sm: "h-11 rounded-md px-3.5 text-sm",
        lg: "h-12 rounded-md px-7 text-base",
        icon: "size-11 rounded-md",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
