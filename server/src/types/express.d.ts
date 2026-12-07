import type { Role } from "../generated/prisma/enums.js";

// Passport declares an empty global `Express.User`; we fill in what `requireAuth` attaches.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface User {
      id: string;
      role: Role;
    }
  }
}

export {};
