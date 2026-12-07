import { prisma } from "../config/prisma.js";

export async function listCategories() {
  const rows = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, _count: { select: { medicines: true } } },
    orderBy: { name: "asc" },
  });
  return rows.map(({ _count, ...c }) => ({ ...c, medicineCount: _count.medicines }));
}
