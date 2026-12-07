import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Read loosely so `prisma generate` (which needs no database) works before .env exists.
    // migrate/seed commands fail with a clear error if this is empty.
    url: process.env.DATABASE_URL ?? "",
  },
});
