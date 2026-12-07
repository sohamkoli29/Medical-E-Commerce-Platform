import { prisma } from "../config/prisma.js";
import { MAX_QTY_PER_ITEM, type CartLineInput } from "../validators/cart.validator.js";

const lineSelect = {
  qty: true,
  medicine: {
    select: {
      id: true,
      name: true,
      slug: true,
      strength: true,
      imageUrl: true,
      price: true,
      mrp: true,
      stock: true,
      requiresPrescription: true,
    },
  },
} as const;

/** The saved cart, shaped like the browser cart (prices and stock are always current). */
export async function getCart(userId: string) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    select: lineSelect,
    orderBy: { updatedAt: "asc" },
  });
  return rows
    .filter((r) => r.medicine.stock > 0)
    .map(({ qty, medicine: m }) => ({
      medicineId: m.id,
      slug: m.slug,
      name: m.name,
      strength: m.strength,
      imageUrl: m.imageUrl,
      price: Number(m.price),
      mrp: Number(m.mrp),
      stock: m.stock,
      requiresPrescription: m.requiresPrescription,
      qty: Math.min(qty, m.stock, MAX_QTY_PER_ITEM),
    }));
}

/** Only lines for medicines that exist, with quantities clamped to stock. */
async function sanitise(lines: CartLineInput[]) {
  const ids = [...new Set(lines.map((l) => l.medicineId))];
  const stock = new Map(
    (await prisma.medicine.findMany({ where: { id: { in: ids } }, select: { id: true, stock: true } })).map((m) => [
      m.id,
      m.stock,
    ]),
  );
  return lines
    .filter((l) => stock.has(l.medicineId))
    .map((l) => ({ ...l, qty: Math.min(l.qty, stock.get(l.medicineId) ?? 0, MAX_QTY_PER_ITEM) }));
}

/**
 * Login merge: for an item in both carts keep the larger quantity
 * (adding them would surprise people who added the same item on two devices).
 */
export async function mergeCart(userId: string, lines: CartLineInput[]) {
  const clean = (await sanitise(lines)).filter((l) => l.qty > 0);
  const existing = new Map(
    (await prisma.cartItem.findMany({ where: { userId }, select: { medicineId: true, qty: true } })).map((c) => [
      c.medicineId,
      c.qty,
    ]),
  );

  await prisma.$transaction(
    clean.map((l) =>
      prisma.cartItem.upsert({
        where: { userId_medicineId: { userId, medicineId: l.medicineId } },
        create: { userId, medicineId: l.medicineId, qty: l.qty },
        update: { qty: Math.max(l.qty, existing.get(l.medicineId) ?? 0) },
      }),
    ),
  );
  return getCart(userId);
}

/** Set quantities; 0 removes. */
export async function updateCart(userId: string, lines: CartLineInput[]) {
  const clean = await sanitise(lines);
  await prisma.$transaction(
    clean.map((l) =>
      l.qty === 0
        ? prisma.cartItem.deleteMany({ where: { userId, medicineId: l.medicineId } })
        : prisma.cartItem.upsert({
            where: { userId_medicineId: { userId, medicineId: l.medicineId } },
            create: { userId, medicineId: l.medicineId, qty: l.qty },
            update: { qty: l.qty },
          }),
    ),
  );
  return getCart(userId);
}

export async function removeFromCart(userId: string, medicineId: string) {
  await prisma.cartItem.deleteMany({ where: { userId, medicineId } });
  return getCart(userId);
}

export async function clearCart(userId: string) {
  await prisma.cartItem.deleteMany({ where: { userId } });
}
