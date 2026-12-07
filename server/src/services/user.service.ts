import { prisma } from "../config/prisma.js";
import { publicUserSelect } from "./auth.service.js";
import type { UpdateProfileInput } from "../validators/user.validator.js";

export function updateProfile(userId: string, input: UpdateProfileInput) {
  return prisma.user.update({ where: { id: userId }, data: input, select: publicUserSelect });
}

const FREQUENT_LIMIT = 6;

/**
 * Medicine history summary, computed from order items (cancelled orders excluded):
 *  - stats: number of orders, amount spent, distinct medicines;
 *  - frequentlyBought: medicines ranked by how many separate orders they appeared in,
 *    then by units, with the last time each was ordered.
 * The order timeline itself comes from GET /orders/me (paginated).
 */
export async function getMedicineHistory(userId: string) {
  const orderWhere = { userId, status: { not: "CANCELLED" as const } };

  const [orderAgg, items] = await Promise.all([
    prisma.order.aggregate({ where: orderWhere, _count: { _all: true }, _sum: { totalAmount: true } }),
    prisma.orderItem.findMany({
      where: { order: orderWhere },
      select: { medicineId: true, quantity: true, orderId: true, order: { select: { createdAt: true } } },
    }),
  ]);

  const byMedicine = new Map<string, { orders: Set<string>; units: number; last: Date }>();
  for (const i of items) {
    const entry = byMedicine.get(i.medicineId) ?? { orders: new Set<string>(), units: 0, last: i.order.createdAt };
    entry.orders.add(i.orderId);
    entry.units += i.quantity;
    if (i.order.createdAt > entry.last) entry.last = i.order.createdAt;
    byMedicine.set(i.medicineId, entry);
  }

  const ranked = [...byMedicine.entries()]
    .sort(([, a], [, b]) => b.orders.size - a.orders.size || b.units - a.units || b.last.getTime() - a.last.getTime())
    .slice(0, FREQUENT_LIMIT);

  const medicines = await prisma.medicine.findMany({
    where: { id: { in: ranked.map(([id]) => id) } },
    select: {
      id: true, name: true, slug: true, brand: true, dosageForm: true, strength: true, price: true, mrp: true,
      stock: true, imageUrl: true, requiresPrescription: true, category: { select: { name: true, slug: true } },
    },
  });
  const byId = new Map(medicines.map((m) => [m.id, m]));

  const frequentlyBought = ranked.flatMap(([id, stats]) => {
    const m = byId.get(id);
    if (!m) return [];
    return [
      {
        medicine: { ...m, price: Number(m.price), mrp: Number(m.mrp) },
        timesOrdered: stats.orders.size,
        totalUnits: stats.units,
        lastOrderedAt: stats.last.toISOString(),
      },
    ];
  });

  return {
    stats: {
      orders: orderAgg._count._all,
      totalSpent: Number(orderAgg._sum.totalAmount ?? 0),
      distinctMedicines: byMedicine.size,
    },
    frequentlyBought,
  };
}
