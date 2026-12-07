import "server-only";
import { api, ApiClientError } from "@/lib/api";
import { CATALOG_TAG } from "@/lib/catalog-tag";
import type { Paginated } from "@/types/api";
import type { Category, MedicineCard, MedicineDetail, MedicineQuery } from "@/types/medicine";

/**
 * Server-side catalogue reads with ISR. Pages built from these stay static
 * and refresh in the background at most every REVALIDATE seconds.
 */
export const REVALIDATE = 300;
const cache = { next: { revalidate: REVALIDATE, tags: [CATALOG_TAG] } };

export const PAGE_SIZE = 12;

export function getCategories() {
  return api<Category[]>("/categories", cache);
}

export function getMedicines(query: MedicineQuery) {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), sort: query.sort ?? "newest" });
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  return api<Paginated<MedicineCard>>(`/medicines?${params}`, cache);
}

export async function getFeatured(limit = 8) {
  const res = await api<Paginated<MedicineCard>>(`/medicines?featured=true&limit=${limit}`, cache);
  return res.items;
}

export function getBestsellers(limit = 8) {
  return api<MedicineCard[]>(`/medicines/bestsellers?limit=${limit}`, cache);
}

/** null when the medicine doesn't exist, so the page can call notFound(). */
export async function getMedicine(slug: string) {
  try {
    return await api<MedicineDetail>(`/medicines/${encodeURIComponent(slug)}`, cache);
  } catch (err) {
    if (err instanceof ApiClientError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
}

/** Slugs to pre-render at build time. An empty list if the API is down during the build. */
export async function getMedicineSlugs() {
  try {
    return await api<string[]>("/medicines/slugs", cache);
  } catch {
    return [];
  }
}
