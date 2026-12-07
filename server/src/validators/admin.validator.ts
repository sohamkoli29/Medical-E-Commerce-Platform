import { z } from "zod";

export const DOSAGE_FORMS = ["TABLET", "SYRUP", "CAPSULE", "OINTMENT", "DROPS"] as const;
export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const money = z.coerce.number().positive("Must be more than 0").max(100000).multipleOf(0.01, "Use at most 2 decimals");

const medicineBase = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(120),
  brand: z.string().trim().min(2, "Enter the brand").max(80),
  categoryId: z.string().trim().min(1, "Choose a category"),
  description: z.string().trim().min(20, "Write at least 20 characters").max(2000),
  composition: z.string().trim().min(3, "Enter the composition").max(300),
  dosageForm: z.enum(DOSAGE_FORMS, { error: "Choose a dosage form" }),
  strength: z.string().trim().min(1, "Enter the strength").max(60),
  price: money,
  mrp: money,
  stock: z.coerce.number().int().min(0).max(100000),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v.startsWith("/medicines/") || /^https:\/\/\S+$/.test(v), "Use /medicines/… or an https:// link"),
  requiresPrescription: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(30)).max(12).default([]),
});

const priceNotAboveMrp = (v: { price?: number; mrp?: number }) => v.price === undefined || v.mrp === undefined || v.price <= v.mrp;

export const createMedicineSchema = medicineBase.refine(priceNotAboveMrp, {
  message: "Selling price can't be more than MRP",
  path: ["price"],
});

export const updateMedicineSchema = medicineBase.partial().refine(priceNotAboveMrp, {
  message: "Selling price can't be more than MRP",
  path: ["price"],
});

export const stockSchema = z.object({ stock: z.coerce.number().int().min(0, "Stock can't be negative").max(100000) });

export const idParamsSchema = z.object({ id: z.string().trim().min(1).max(40) });

export const adminMedicinesQuerySchema = z.object({
  q: z.string().trim().max(80).optional().transform((v) => v || undefined),
  stock: z.enum(["all", "low", "out"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

export const adminOrdersQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES, { error: "Choose a status" }) });

export type CreateMedicineInput = z.infer<typeof createMedicineSchema>;
export type UpdateMedicineInput = z.infer<typeof updateMedicineSchema>;
export type AdminMedicinesQuery = z.infer<typeof adminMedicinesQuerySchema>;
export type AdminOrdersQuery = z.infer<typeof adminOrdersQuerySchema>;
