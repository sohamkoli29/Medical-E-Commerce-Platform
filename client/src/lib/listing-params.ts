import { SORT_OPTIONS, type MedicineQuery, type SortValue } from "@/types/medicine";

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const isSort = (v: string | undefined): v is SortValue => SORT_OPTIONS.some((o) => o.value === v);

/** Turns untrusted URL params into a clean query (bad values fall back to defaults). */
export function parseListingParams(raw: RawParams): Required<Pick<MedicineQuery, "sort" | "page">> & MedicineQuery {
  const q = first(raw.q)?.trim().slice(0, 80) || undefined;
  const category = first(raw.category);
  const sort = first(raw.sort);
  const page = Number(first(raw.page));
  return {
    q,
    category: category && /^[a-z0-9-]+$/.test(category) ? category : undefined,
    sort: isSort(sort) ? sort : "newest",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** Builds /medicines?… from a query, leaving defaults out of the URL. */
export function listingHref(query: MedicineQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const s = params.toString();
  return s ? `/medicines?${s}` : "/medicines";
}
