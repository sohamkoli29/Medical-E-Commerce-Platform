export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
export type PaymentMethod = "COD" | "UPI_DEMO";

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export type ShippingAddress = Omit<Address, "isDefault">;

export interface OrderItem {
  id: string;
  quantity: number;
  priceAtPurchase: number;
  medicine: { id: string; name: string; slug: string; strength: string; imageUrl: string; requiresPrescription: boolean };
}

export interface Order {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}
