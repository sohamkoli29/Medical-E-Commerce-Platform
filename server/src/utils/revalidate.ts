import { env } from "../config/env.js";

/**
 * Asks the Next.js app to drop its cached catalogue (home, listing, product pages).
 * Fire-and-forget: a failure only means pages refresh on their normal 5-minute timer.
 */
export function revalidateCatalog() {
  if (!env.REVALIDATE_SECRET) return;
  void fetch(`${env.CLIENT_URL}/api/revalidate`, {
    method: "POST",
    headers: { "x-revalidate-secret": env.REVALIDATE_SECRET },
    signal: AbortSignal.timeout(3000),
  }).catch(() => {});
}
