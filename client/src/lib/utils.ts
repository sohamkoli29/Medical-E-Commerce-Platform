import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

/** Prices arrive from Prisma Decimal as strings; format either form as rupees. */
export function formatPrice(value: number | string) {
  return inr.format(typeof value === "string" ? Number(value) : value);
}
