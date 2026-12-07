export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  phone: string | null;
  role: Role;
  createdAt: string;
}
