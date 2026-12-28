import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export const DEFAULT_DATABASE_URL = "file:./data/store.db";

// A local database allows one writer at a time. Others wait instead of failing.
const LOCK_TIMEOUT_MS = 5000;

export function createDatabase(url: string, authToken?: string) {
  return drizzle({ connection: { url, authToken, timeout: LOCK_TIMEOUT_MS }, schema });
}

export type Database = ReturnType<typeof createDatabase>;
