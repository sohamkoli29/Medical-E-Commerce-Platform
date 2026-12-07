import type { MedicineCard } from "./medicine";

export interface FrequentItem {
  medicine: MedicineCard;
  timesOrdered: number;
  totalUnits: number;
  lastOrderedAt: string;
}

export interface MedicineHistory {
  stats: { orders: number; totalSpent: number; distinctMedicines: number };
  frequentlyBought: FrequentItem[];
}
