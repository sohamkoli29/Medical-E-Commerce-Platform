import { z } from "zod";

const email = z
  .string({ error: "Enter your email address" })
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const registerSchema = z.object({
  name: z
    .string({ error: "Enter your name" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  email,
  password: z
    .string({ error: "Enter a password" })
    .min(8, "Use at least 8 characters")
    .max(72, "Use 72 characters or fewer") // bcrypt only reads the first 72 bytes
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
});

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Enter your password" }).min(1, "Enter your password"),
});

export const googleStartQuerySchema = z.object({
  next: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
