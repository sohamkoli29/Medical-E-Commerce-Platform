import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import { ApiError } from "../utils/ApiError.js";
import { paginationMeta } from "../utils/response.js";
import type { ListMedicinesQuery, MedicineSort } from "../validators/medicine.validator.js";

/** Card-sized selection: everything a listing tile needs, nothing more. */
const cardSelect = {
  id: true,
  name: true,
  slug: true,
  brand: true,
  dosageForm: true,
  strength: true,
  price: true,
  mrp: true,
  stock: true,
  imageUrl: true,
  requiresPrescription: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.MedicineSelect;

const detailSelect = {
  ...cardSelect,
  description: true,
  composition: true,
  tags: true,
  categoryId: true,
} satisfies Prisma.MedicineSelect;

type CardRow = Prisma.MedicineGetPayload<{ select: typeof cardSelect }>;
type DetailRow = Prisma.MedicineGetPayload<{ select: typeof detailSelect }>;

/** Prisma returns money as Decimal; send plain numbers to the client. */
function toCard(row: CardRow) {
  return { ...row, price: Number(row.price), mrp: Number(row.mrp) };
}
export type MedicineCard = ReturnType<typeof toCard>;

function toDetail(row: DetailRow) {
  const { categoryId: _categoryId, ...rest } = row;
  return { ...rest, price: Number(row.price), mrp: Number(row.mrp) };
}

const orderBy: Record<MedicineSort, Prisma.MedicineOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }, { name: "asc" }],
  "price-asc": [{ price: "asc" }, { name: "asc" }],
  "price-desc": [{ price: "desc" }, { name: "asc" }],
  name: [{ name: "asc" }],
};

export async function listMedicines(query: ListMedicinesQuery) {
  const { q, category, sort, page, limit, featured } = query;

  const where: Prisma.MedicineWhereInput = {
    ...(category ? { category: { slug: category } } : {}),
    ...(featured !== undefined ? { isFeatured: featured } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { brand: { contains: q, mode: "insensitive" } },
            { composition: { contains: q, mode: "insensitive" } },
            { tags: { has: q.toLowerCase() } },
          ],
        }
      : {}),
  };

  const [rows, total] = await prisma.$transaction([
    prisma.medicine.findMany({
      where,
      select: cardSelect,
      orderBy: orderBy[sort],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.medicine.count({ where }),
  ]);

  return { items: rows.map(toCard), meta: paginationMeta(page, limit, total) };
}

/**
 * Most-ordered medicines (by units sold, excluding cancelled orders). With little order
 * history it is topped up with well-stocked OTC items that aren't already featured,
 * so the home page's bestseller and featured rows don't repeat each other.
 */
export async function listBestsellers(limit: number) {
  const sold = await prisma.orderItem.groupBy({
    by: ["medicineId"],
    where: { order: { status: { not: "CANCELLED" } } },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: limit,
  });

  const ids = sold.map((s) => s.medicineId);
  const top = ids.length
    ? await prisma.medicine.findMany({ where: { id: { in: ids } }, select: cardSelect })
    : [];
  const ranked = ids
    .map((id) => top.find((m) => m.id === id))
    .filter((m): m is CardRow => Boolean(m));

  if (ranked.length < limit) {
    const fill = await prisma.medicine.findMany({
      where: { id: { notIn: ids }, requiresPrescription: false, isFeatured: false },
      select: cardSelect,
      orderBy: [{ stock: "desc" }, { name: "asc" }],
      take: limit - ranked.length,
    });
    ranked.push(...fill);
  }

  return ranked.map(toCard);
}

export async function getMedicineBySlug(slug: string) {
  const row = await prisma.medicine.findUnique({ where: { slug }, select: detailSelect });
  if (!row) throw ApiError.notFound("We couldn't find that medicine");

  const related = await prisma.medicine.findMany({
    where: { categoryId: row.categoryId, id: { not: row.id } },
    select: cardSelect,
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    take: 4,
  });

  return { ...toDetail(row), related: related.map(toCard) };
}

/** Every slug, for Next.js generateStaticParams. */
export async function listSlugs() {
  const rows = await prisma.medicine.findMany({ select: { slug: true }, orderBy: { createdAt: "desc" } });
  return rows.map((r) => r.slug);
}
