import { z } from "zod";

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name must be 80 characters or fewer"),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number")
      .nullable()
      .or(z.literal("").transform(() => null)),
    avatar: z
      .string()
      .trim()
      .max(500, "That link is too long")
      .pipe(z.url({ protocol: /^https$/, error: "Use an https:// image link" }))
      .nullable()
      .or(z.literal("").transform(() => null)),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
