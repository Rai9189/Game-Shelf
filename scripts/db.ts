import { readFileSync } from "node:fs";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDatabase, DEFAULT_DATABASE_URL } from "@/db/client";
import { parseGamesCsv, resetStore, seedGames } from "@/db/seed";

async function main() {
  const [command, ...flags] = process.argv.slice(2);
  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
  const isLocal = url.startsWith("file:");

  if (command === "reset" && !isLocal && !flags.includes("--confirm-remote")) {
    throw new Error(
      "Reset deletes all data in the online database. " +
        "If you are sure, run: npm run db:reset -- --confirm-remote",
    );
  }

  const db = createDatabase(url, process.env.DATABASE_AUTH_TOKEN);
  try {
    switch (command) {
      case "migrate":
        await migrate(db, { migrationsFolder: "drizzle" });
        console.log("Migrations applied.");
        break;
      case "seed":
        console.log(`Games added: ${await seedGames(db, loadGames())}.`);
        break;
      case "reset":
        console.log(`Store reset. Games restored: ${await resetStore(db, loadGames())}.`);
        break;
      default:
        throw new Error("Available commands: migrate, seed, reset.");
    }
  } finally {
    db.$client.close();
  }
}

function loadGames() {
  return parseGamesCsv(readFileSync("data/Game.csv", "utf8"));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
