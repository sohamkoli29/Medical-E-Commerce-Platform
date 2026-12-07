import { prisma } from "../config/prisma.js";
import type { OrderStatus, Prisma } from "../generated/prisma/client.js";
import { ApiError } from "../utils/ApiError.js";
import { paginationMeta } from "../utils/response.js";
import { revalidateCatalog } from "../utils/revalidate.js";
import { slugify } from "../utils/slugify.js";
import type {
  AdminMedicinesQuery,
  AdminOrdersQuery,
  CreateMedicineInput,
  UpdateMedicineInput,
} from "../validators/admin.validator.js";

export const LOW_STOCK = 10;

const adminMedicineSelect = {
  id: true, name: true, slug: true, brand: true, categoryId: true, description: true, composition: true,
  dosageForm: true, strength: true, price: true, mrp: true, stock: true, imageUrl: true,
  requiresPrescription: true, isFeatured: true, tags: true, updatedAt: true,
  category: { select: { name: true } },
  _count: { select: { orderItems: true } },
} satisfies Prisma.MedicineSelect;

type AdminMedicineRow = Prisma.MedicineGetPayload<{ select: typeof adminMedicineSelect }>;

const toAdminMedicine = ({ _count, ...m }: AdminMedicineRow) => ({
  ...m,
  price: Number(m.price),
  mrp: Number(m.mrp),
  timesOrdered: _count.orderItems,
});

// ── Overview ────────────────────────────────────────────

export async function getSummary() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const active = { status: { not: "CANCELLED" as const } };

  const [revenue, today, byStatus, lowStock, outOfStock, lowStockItems, customers] = await Promise.all([
    prisma.order.aggregate({ where: active, _sum: { totalAmount: true }, _count: { _all: true } }),
    prisma.order.count({ where: { ...active, createdAt: { gte: startOfToday } } }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.medicine.count({ where: { stock: { gt: 0, lt: LOW_STOCK } } }),
    prisma.medicine.count({ where: { stock: 0 } }),
    prisma.medicine.findMany({
      where: { stock: { lt: LOW_STOCK } },
      select: { id: true, name: true, strength: true, stock: true },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 8,
    }),
    prisma.user.count({ where: { role: "USER" } }),
  ]);

  return {
    revenue: Number(revenue._sum.totalAmount ?? 0),
    orders: revenue._count._all,
    ordersToday: today,
    customers,
    statusCounts: Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])) as Partial<Record<OrderStatus, number>>,
    lowStock,
    outOfStock,
    lowStockItems,
  };
}

// ── Medicines ───────────────────────────────────────────

export async function listMedicines({ q, stock, page, limit }: AdminMedicinesQuery) {
  const where: Prisma.MedicineWhereInput = {
    ...(q
      ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }] }
      : {}),
    ...(stock === "low" ? { stock: { gt: 0, lt: LOW_STOCK } } : stock === "out" ? { stock: 0 } : {}),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.medicine.findMany({ where, select: adminMedicineSelect, orderBy: { updatedAt: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.medicine.count({ where }),
  ]);
  return { items: rows.map(toAdminMedicine), meta: paginationMeta(page, limit, total) };
}

export async function getMedicine(id: string) {
  const row = await prisma.medicine.findUnique({ where: { id }, select: adminMedicineSelect });
  if (!row) throw ApiError.notFound("Medicine not found");
  return toAdminMedicine(row);
}

async function uniqueSlug(name: string, excludeId?: string) {
  const base = slugify(name) || "medicine";
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await prisma.medicine.findFirst({ where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) }, select: { id: true } });
    if (!clash) return slug;
    slug = `${base}-${n}`;
  }
}

async function assertCategory(categoryId: string | undefined) {
  if (!categoryId) return;
  const exists = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!exists) throw ApiError.badRequest("Choose a valid category");
}

export async function createMedicine(input: CreateMedicineInput) {
  await assertCategory(input.categoryId);
  const row = await prisma.medicine.create({
    data: { ...input, slug: await uniqueSlug(input.name) },
    select: adminMedicineSelect,
  });
  revalidateCatalog();
  return toAdminMedicine(row);
}

export async function updateMedicine(id: string, input: UpdateMedicineInput) {
  const current = await prisma.medicine.findUnique({ where: { id }, select: { price: true, mrp: true, name: true } });
  if (!current) throw ApiError.notFound("Medicine not found");
  await assertCategory(input.categoryId);

  // Check price <= MRP against the stored value when only one of them changes.
  const price = input.price ?? Number(current.price);
  const mrp = input.mrp ?? Number(current.mrp);
  if (price > mrp) throw ApiError.badRequest("Selling price can't be more than MRP");

  // The slug stays stable unless the name changes, so existing links keep working.
  const slug = input.name && input.name !== current.name ? await uniqueSlug(input.name, id) : undefined;
  const row = await prisma.medicine.update({
    where: { id },
    data: { ...input, ...(slug ? { slug } : {}) },
    select: adminMedicineSelect,
  });
  revalidateCatalog();
  return toAdminMedicine(row);
}

export async function setStock(id: string, stock: number) {
  const row = await prisma.medicine.update({ where: { id }, data: { stock }, select: adminMedicineSelect });
  revalidateCatalog();
  return toAdminMedicine(row);
}

export async function deleteMedicine(id: string) {
  const row = await prisma.medicine.findUnique({ where: { id }, select: { _count: { select: { orderItems: true } } } });
  if (!row) throw ApiError.notFound("Medicine not found");
  if (row._count.orderItems > 0) {
    // Deleting would break customers' order history; take it off sale instead.
    throw ApiError.conflict("This medicine appears in past orders, so it can't be deleted. Set its stock to 0 to stop selling it.");
  }
  await prisma.medicine.delete({ where: { id } });
  revalidateCatalog();
}

// ── Orders ──────────────────────────────────────────────

/** Which status an order may move to next. Delivered and cancelled orders are final. */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const adminOrderSelect = {
  id: true, status: true, totalAmount: true, createdAt: true, shippingAddress: true,
  user: { select: { name: true, email: true } },
  items: { select: { quantity: true, priceAtPurchase: true, medicine: { select: { name: true, requiresPrescription: true } } } },
} satisfies Prisma.OrderSelect;

type AdminOrderRow = Prisma.OrderGetPayload<{ select: typeof adminOrderSelect }>;

const toAdminOrder = (o: AdminOrderRow) => ({
  ...o,
  totalAmount: Number(o.totalAmount),
  items: o.items.map((i) => ({ ...i, priceAtPurchase: Number(i.priceAtPurchase) })),
  nextStatuses: ALLOWED_TRANSITIONS[o.status],
});

export async function listOrders({ status, page, limit }: AdminOrdersQuery) {
  const where = status ? { status } : {};
  const [rows, total] = await prisma.$transaction([
    prisma.order.findMany({ where, select: adminOrderSelect, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.order.count({ where }),
  ]);
  return { items: rows.map(toAdminOrder), meta: paginationMeta(page, limit, total) };
}

/**
 * Moves an order along its lifecycle. Cancelling puts the stock back, in the same
 * transaction as the status change, and only once (the status check prevents double restores).
 */
export async function updateOrderStatus(id: string, next: OrderStatus) {
  const order = await prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id }, select: { status: true, items: { select: { medicineId: true, quantity: true } } } });
    if (!current) throw ApiError.notFound("Order not found");
    if (!ALLOWED_TRANSITIONS[current.status].includes(next)) {
      throw ApiError.badRequest(`A ${current.status.toLowerCase()} order can't be marked ${next.toLowerCase()}`);
    }
    // Guard against two admins changing the same order at once.
    const { count } = await tx.order.updateMany({ where: { id, status: current.status }, data: { status: next } });
    if (count === 0) throw ApiError.conflict("This order was just updated by someone else. Refresh and try again.");

    if (next === "CANCELLED") {
      for (const item of current.items) {
        await tx.medicine.update({ where: { id: item.medicineId }, data: { stock: { increment: item.quantity } } });
      }
    }
    return tx.order.findUniqueOrThrow({ where: { id }, select: adminOrderSelect });
  });
  if (next === "CANCELLED") revalidateCatalog();
  return toAdminOrder(order);
}
