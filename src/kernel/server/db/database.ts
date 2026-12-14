import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { type SQL, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

export type Database = PgDatabase<PgQueryResultHKT>;

export type DatabaseSession = {
  current: () => Database;
  runExclusively: <T>(work: () => Promise<T>) => Promise<T>;
};

const WRITE_LOCK_ID = 20261231;

function takeWriteLock(): SQL {
  return sql`select pg_advisory_xact_lock(${WRITE_LOCK_ID})`;
}

// Every write waits for the one before it, across all slices. One booth computer never notices the wait, and it rules
// out two families getting one number, one press making two draws, or a gift being recorded while the exchange starts.
export function createDatabaseSession(database: Database): DatabaseSession {
  const activeTransaction = new AsyncLocalStorage<Database>();

  return {
    current: () => activeTransaction.getStore() ?? database,
    runExclusively: async (work) => {
      if (activeTransaction.getStore()) return work();
      return database.transaction(async (transaction) => {
        await transaction.execute(takeWriteLock());
        return activeTransaction.run(transaction, work);
      });
    },
  };
}
