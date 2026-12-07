import { z } from "zod";

export const SORTS = ["newest", "price-asc", "price-desc", "name"] as const;
export type MedicineSort = (typeof SORTS)[number];

export const listMedicinesQuerySchema = z.object({
  q: z.string().trim().max(80).optional().transform((v) => v || undefined),
  category: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Invalid category")
    .optional(),
  sort: z.enum(SORTS).default("newest"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});

export const slugParamsSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Invalid medicine"),
});

export const bestsellersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(24).default(8),
});

export type ListMedicinesQuery = z.infer<typeof listMedicinesQuerySchema>;
