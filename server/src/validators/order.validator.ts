import { z } from "zod";
import { MAX_QTY_PER_ITEM } from "./cart.validator.js";

export const PAYMENT_METHODS = ["COD", "UPI_DEMO"] as const;

export const createOrderSchema = z.object({
  addressId: z.string().trim().min(1, "Choose a delivery address").max(40),
  paymentMethod: z.enum(PAYMENT_METHODS, { error: "Choose how you'll pay" }),
  items: z
    .array(
      z.object({
        medicineId: z.string().trim().min(1).max(40),
        quantity: z.coerce.number().int().min(1).max(MAX_QTY_PER_ITEM),
      }),
    )
    .min(1, "Your cart is empty")
    .max(50),
});

export const orderParamsSchema = z.object({ id: z.string().trim().min(1).max(40) });

export const myOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
