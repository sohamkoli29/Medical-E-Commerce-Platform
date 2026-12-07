/**
 * Mock payment gateway. Both methods are approved instantly so the demo flow is complete;
 * a real integration (e.g. Razorpay) would create a payment intent here and confirm the
 * order from a verified webhook instead.
 */
export type PaymentMethod = "COD" | "UPI_DEMO";

export interface PaymentResult {
  approved: boolean;
  reference: string;
}

export function chargeMock(method: PaymentMethod, amount: number): PaymentResult {
  const reference = `${method === "COD" ? "COD" : "UPI"}-${Date.now().toString(36).toUpperCase()}`;
  return { approved: amount > 0, reference };
}
