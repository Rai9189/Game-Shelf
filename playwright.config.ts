import { defineConfig, devices } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // A separate database, so the tests never touch the local store.
    command: `npm run db:migrate && npm run db:reset && npm run start -- --port ${port}`,
    env: { DATABASE_URL: "file:./data/e2e.db", DATABASE_AUTH_TOKEN: "" },
    port,
    reuseExistingServer: false,
  },
});
