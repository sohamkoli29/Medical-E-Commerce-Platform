import { z } from "zod";

export const MAX_QTY_PER_ITEM = 10;

const cuid = z.string().trim().min(1).max(40);

const cartLine = z.object({
  medicineId: cuid,
  qty: z.coerce.number().int().min(0).max(MAX_QTY_PER_ITEM),
});

/** POST /cart — merge the browser cart into the saved cart (used right after login). */
export const mergeCartSchema = z.object({
  items: z.array(cartLine).max(50),
});

/** PATCH /cart — set quantities; qty 0 removes the line. */
export const updateCartSchema = z.object({
  items: z.array(cartLine).min(1).max(50),
});

export const cartItemParamsSchema = z.object({ medicineId: cuid });

export type CartLineInput = z.infer<typeof cartLine>;
