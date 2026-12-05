import { defineConfig } from "prisma/config";

// Prisma 7 no longer loads .env on its own.
try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the real environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Read the URL directly instead of with prisma's env(), which throws when the
  // variable is missing. `prisma generate` (run on every npm install, e.g. on a
  // frontend-only Vercel build) needs no database; migrate commands still fail
  // with a clear error if DATABASE_URL is unset.
  datasource: { url: process.env.DATABASE_URL },
});
