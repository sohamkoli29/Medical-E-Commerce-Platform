import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import type { AddressInput, UpdateAddressInput } from "../validators/address.validator.js";

const addressSelect = {
  id: true,
  fullName: true,
  phone: true,
  line1: true,
  line2: true,
  city: true,
  state: true,
  pincode: true,
  isDefault: true,
} as const;

const MAX_ADDRESSES = 10;

export function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    select: addressSelect,
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function createAddress(userId: string, input: AddressInput) {
  return prisma.$transaction(async (tx) => {
    const count = await tx.address.count({ where: { userId } });
    if (count >= MAX_ADDRESSES) throw ApiError.badRequest(`You can save up to ${MAX_ADDRESSES} addresses`);
    // The first address is always the default; a new default replaces the old one.
    const isDefault = count === 0 || input.isDefault;
    if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return tx.address.create({ data: { ...input, userId, isDefault }, select: addressSelect });
  });
}

export async function updateAddress(userId: string, id: string, input: UpdateAddressInput) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.address.findFirst({ where: { id, userId }, select: { isDefault: true } });
    if (!existing) throw ApiError.notFound("Address not found");
    if (input.isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    // Can't un-default the only default; pick another address as default instead.
    const data = existing.isDefault && input.isDefault === false ? { ...input, isDefault: true } : input;
    return tx.address.update({ where: { id }, data, select: addressSelect });
  });
}

export async function deleteAddress(userId: string, id: string) {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.address.findFirst({ where: { id, userId }, select: { isDefault: true } });
    if (!existing) throw ApiError.notFound("Address not found");
    // Orders keep their own copy of the address (shippingAddress), so history survives this.
    await tx.address.delete({ where: { id } });
    if (existing.isDefault) {
      const next = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { id: true } });
      if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  });
}
