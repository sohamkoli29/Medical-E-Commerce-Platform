import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations use the direct (non-pooled) connection when DIRECT_URL is set (Neon),
    // because PgBouncer-style poolers don't support everything migrate needs.
    // Read loosely so `prisma generate` (which needs no database) works before .env exists.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || "",
  },
});
