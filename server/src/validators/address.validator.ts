import { z } from "zod";

const text = (label: string, max = 120) =>
  z.string({ error: `Enter ${label}` }).trim().min(2, `Enter ${label}`).max(max, `${label} is too long`);

export const addressSchema = z.object({
  fullName: text("the recipient's name", 80),
  phone: z
    .string({ error: "Enter a phone number" })
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"),
  line1: text("the house and street", 160),
  line2: z.string().trim().max(160).optional().transform((v) => v || null),
  city: text("the city", 60),
  state: text("the state", 60),
  pincode: z
    .string({ error: "Enter a pincode" })
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a 6-digit pincode"),
  isDefault: z.boolean().optional().default(false),
});

export const updateAddressSchema = addressSchema.partial();

export const addressParamsSchema = z.object({ id: z.string().trim().min(1).max(40) });

export type AddressInput = z.infer<typeof addressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
