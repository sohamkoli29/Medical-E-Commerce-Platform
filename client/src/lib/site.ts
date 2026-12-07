/** Rename the product here; everything else reads from this object. */
export const site = {
  name: "Dawa",
  tagline: "Your neighbourhood chemist, online",
  description:
    "Order everyday medicines, vitamins and health essentials with clear information on every pack.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
