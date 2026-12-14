import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  createDatabaseSession,
  type Database,
  type DatabaseSession,
} from "./database";

// The same address as in compose.yaml. Not a secret: only programs on this computer can reach it.
const LOCAL_DATABASE_URL =
  "postgresql://postgres:postgres@127.0.0.1:55322/postgres";
const CONNECTION_TIMEOUT_MS = 5000;

// `next dev` reloads this module on every edit; the global keeps it from opening a new pool each time.
const globalStore = globalThis as { partyDatabaseSession?: DatabaseSession };

function openSession(): DatabaseSession {
  const pool = new Pool({
    connectionString: LOCAL_DATABASE_URL,
    connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
  });
  // Without a listener, an idle connection dropped by a database restart would crash the whole app.
  pool.on("error", (error) => console.error("Database connection lost", error));
  return createDatabaseSession(drizzle(pool));
}

function partySession(): DatabaseSession {
  globalStore.partyDatabaseSession ??= openSession();
  return globalStore.partyDatabaseSession;
}

export function currentDatabase(): Database {
  return partySession().current();
}

export function runExclusively<T>(work: () => Promise<T>): Promise<T> {
  return partySession().runExclusively(work);
}
