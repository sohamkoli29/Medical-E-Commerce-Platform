import type { DosageForm } from "./medicine";
import type { OrderStatus, ShippingAddress } from "./order";

export interface AdminSummary {
  revenue: number;
  orders: number;
  ordersToday: number;
  customers: number;
  statusCounts: Partial<Record<OrderStatus, number>>;
  lowStock: number;
  outOfStock: number;
  lowStockItems: { id: string; name: string; strength: string; stock: number }[];
}

export interface AdminMedicine {
  id: string;
  name: string;
  slug: string;
  brand: string;
  categoryId: string;
  category: { name: string };
  description: string;
  composition: string;
  dosageForm: DosageForm;
  strength: string;
  price: number;
  mrp: number;
  stock: number;
  imageUrl: string;
  requiresPrescription: boolean;
  isFeatured: boolean;
  tags: string[];
  updatedAt: string;
  timesOrdered: number;
}

export interface AdminOrder {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  shippingAddress: ShippingAddress;
  user: { name: string; email: string };
  items: { quantity: number; priceAtPurchase: number; medicine: { name: string; requiresPrescription: boolean } }[];
  nextStatuses: OrderStatus[];
}

export const LOW_STOCK = 10;
