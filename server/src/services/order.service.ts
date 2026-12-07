import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import { ApiError } from "../utils/ApiError.js";
import { paginationMeta } from "../utils/response.js";
import { revalidateCatalog } from "../utils/revalidate.js";
import type { CreateOrderInput } from "../validators/order.validator.js";
import { MAX_QTY_PER_ITEM } from "../validators/cart.validator.js";
import { getCart } from "./cart.service.js";
import { chargeMock } from "./payment.service.js";

const orderSelect = {
  id: true,
  status: true,
  totalAmount: true,
  shippingAddress: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      id: true,
      quantity: true,
      priceAtPurchase: true,
      medicine: {
        select: { id: true, name: true, slug: true, strength: true, imageUrl: true, requiresPrescription: true },
      },
    },
  },
} satisfies Prisma.OrderSelect;

type OrderRow = Prisma.OrderGetPayload<{ select: typeof orderSelect }>;

function toOrder(row: OrderRow) {
  return {
    ...row,
    totalAmount: Number(row.totalAmount),
    items: row.items.map((i) => ({ ...i, priceAtPurchase: Number(i.priceAtPurchase) })),
  };
}

/**
 * Places an order atomically. Inside one transaction we:
 *  1. load the address (must belong to the user) and current prices,
 *  2. decrement stock with a conditional update (stock >= qty), so two buyers can never
 *     both take the last unit — the loser's update matches 0 rows and the whole order rolls back,
 *  3. create the order with prices taken from the database (never from the client),
 *  4. run the mock payment and mark the order CONFIRMED.
 */
export async function placeOrder(userId: string, input: CreateOrderInput) {
  // Merge duplicate lines for the same medicine.
  const qtyById = new Map<string, number>();
  for (const i of input.items) qtyById.set(i.medicineId, (qtyById.get(i.medicineId) ?? 0) + i.quantity);

  const order = await prisma.$transaction(
    async (tx) => {
      const address = await tx.address.findFirst({
        where: { id: input.addressId, userId },
        select: { id: true, fullName: true, phone: true, line1: true, line2: true, city: true, state: true, pincode: true },
      });
      if (!address) throw ApiError.badRequest("Choose a delivery address");

      const medicines = await tx.medicine.findMany({
        where: { id: { in: [...qtyById.keys()] } },
        select: { id: true, name: true, price: true },
      });
      if (medicines.length !== qtyById.size) {
        throw ApiError.badRequest("Some items in your cart are no longer sold. Remove them and try again.");
      }

      for (const m of medicines) {
        const quantity = qtyById.get(m.id) ?? 0;
        const { count } = await tx.medicine.updateMany({
          where: { id: m.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (count === 0) {
          const left = await tx.medicine.findUnique({ where: { id: m.id }, select: { stock: true } });
          throw ApiError.conflict(
            left && left.stock > 0
              ? `Only ${left.stock} of ${m.name} left. Lower the quantity and try again.`
              : `${m.name} just went out of stock. Remove it to continue.`,
          );
        }
      }

      const items = medicines.map((m) => ({ medicineId: m.id, quantity: qtyById.get(m.id) ?? 0, priceAtPurchase: m.price }));
      const total = items.reduce((sum, i) => sum + Number(i.priceAtPurchase) * i.quantity, 0);

      const created = await tx.order.create({
        data: {
          userId,
          addressId: address.id,
          shippingAddress: { ...address },
          totalAmount: total,
          status: "PENDING",
          items: { create: items },
        },
        select: { id: true },
      });

      const payment = chargeMock(input.paymentMethod, total);
      if (!payment.approved) throw ApiError.badRequest("Payment was declined. Try another method.");

      // Ordered items leave the saved cart; anything else in it stays.
      await tx.cartItem.deleteMany({ where: { userId, medicineId: { in: [...qtyById.keys()] } } });

      return tx.order.update({ where: { id: created.id }, data: { status: "CONFIRMED" }, select: orderSelect });
    },
    { timeout: 15_000 },
  );

  revalidateCatalog(); // stock changed, so "Only N left" labels on cached pages update
  return toOrder(order);
}

export async function listMyOrders(userId: string, page: number, limit: number) {
  const where = { userId };
  const [rows, total] = await prisma.$transaction([
    prisma.order.findMany({ where, select: orderSelect, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.order.count({ where }),
  ]);
  return { items: rows.map(toOrder), meta: paginationMeta(page, limit, total) };
}

/** Owners see their own orders; admins can open any order. Others get 404, not 403, so ids don't leak. */
export async function getOrder(user: Express.User, id: string) {
  const row = await prisma.order.findFirst({
    where: { id, ...(user.role === "ADMIN" ? {} : { userId: user.id }) },
    select: orderSelect,
  });
  if (!row) throw ApiError.notFound("Order not found");
  return toOrder(row);
}

/**
 * Reorder: adds a past order's items to the saved cart at today's prices.
 * Quantities add to whatever is already in the cart (capped by stock and the per-item limit);
 * items that are now out of stock or no longer sold are reported back instead of added.
 */
export async function reorder(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: { items: { select: { quantity: true, medicine: { select: { id: true, name: true, stock: true } } } } },
  });
  if (!order) throw ApiError.notFound("Order not found");

  const existing = new Map(
    (await prisma.cartItem.findMany({ where: { userId }, select: { medicineId: true, qty: true } })).map((c) => [c.medicineId, c.qty]),
  );

  const added: string[] = [];
  const skipped: string[] = [];
  const writes = [];
  for (const { quantity, medicine } of order.items) {
    if (medicine.stock <= 0) {
      skipped.push(medicine.name);
      continue;
    }
    const qty = Math.min((existing.get(medicine.id) ?? 0) + quantity, medicine.stock, MAX_QTY_PER_ITEM);
    added.push(medicine.name);
    writes.push(
      prisma.cartItem.upsert({
        where: { userId_medicineId: { userId, medicineId: medicine.id } },
        create: { userId, medicineId: medicine.id, qty },
        update: { qty },
      }),
    );
  }
  await prisma.$transaction(writes);

  return { cart: await getCart(userId), added, skipped };
}
