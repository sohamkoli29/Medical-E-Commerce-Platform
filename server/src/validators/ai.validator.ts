import { z } from "zod";

export const chatSchema = z.object({
  message: z.string().trim().min(1, "Type a question").max(500, "Keep it under 500 characters"),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .max(20)
    .default([]),
});

export type ChatInput = z.infer<typeof chatSchema>;
