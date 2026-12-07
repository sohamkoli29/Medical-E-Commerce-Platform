export type DosageForm = "TABLET" | "SYRUP" | "CAPSULE" | "OINTMENT" | "DROPS";

export interface Category {
  id: string;
  name: string;
  slug: string;
  medicineCount: number;
}

export interface MedicineCard {
  id: string;
  name: string;
  slug: string;
  brand: string;
  dosageForm: DosageForm;
  strength: string;
  price: number;
  mrp: number;
  stock: number;
  imageUrl: string;
  requiresPrescription: boolean;
  category: { name: string; slug: string };
}

export interface MedicineDetail extends MedicineCard {
  description: string;
  composition: string;
  tags: string[];
  related: MedicineCard[];
}

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export interface MedicineQuery {
  q?: string;
  category?: string;
  sort?: SortValue;
  page?: number;
}
