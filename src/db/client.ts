import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export const DEFAULT_DATABASE_URL = "file:./data/store.db";

export function createDatabase(url: string, authToken?: string) {
  return drizzle({ connection: { url, authToken }, schema });
}

export type Database = ReturnType<typeof createDatabase>;
