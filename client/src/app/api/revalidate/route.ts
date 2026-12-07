import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { CATALOG_TAG } from "@/lib/catalog-tag";

/**
 * Called by the Express API after admin edits and new orders. Route handlers take precedence
 * over the /api/* rewrite, so this one path is served by Next.js itself.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ success: false, data: null, message: "Not allowed" }, { status: 401 });
  }
  // expire: 0 so the next visitor gets fresh prices and stock, not a stale copy.
  revalidateTag(CATALOG_TAG, { expire: 0 });
  return NextResponse.json({ success: true, data: { revalidated: CATALOG_TAG }, message: "Catalogue refreshed" });
}
