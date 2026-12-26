import { createDatabase, DEFAULT_DATABASE_URL } from "./client";

/** The database used by the app. Tests and scripts create their own. */
export const db = createDatabase(
  process.env.DATABASE_URL || DEFAULT_DATABASE_URL,
  process.env.DATABASE_AUTH_TOKEN,
);
