import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { Database } from "./database";

const MIGRATIONS_DIR = join(process.cwd(), "supabase", "migrations");

// For tests only: a real Postgres running inside the test process, built from the same migrations as the party database.
export async function createTestDatabase(): Promise<Database> {
  const client = new PGlite();
  const migrationFiles = readdirSync(MIGRATIONS_DIR)
    .filter((fileName) => fileName.endsWith(".sql"))
    .sort();
  for (const fileName of migrationFiles) {
    await client.exec(readFileSync(join(MIGRATIONS_DIR, fileName), "utf8"));
  }
  return drizzle(client);
}
