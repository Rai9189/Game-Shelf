import { expect, test, type Page } from "@playwright/test";
import { createDatabase } from "@/db/client";
import { sellGame } from "@/db/sell-game";

const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });

async function addSale(title: string) {
  const db = createDatabase("file:./data/e2e.db");
  await sellGame(db, {
    title,
    console: "Nintendo Switch",
    genre: "Metroidvania",
    publisher: "Test Studio",
    releaseYear: 2017,
    offerPrice: 100_000,
  });
  db.$client.close();
}

test("a purchase appears in the history and can be filtered", async ({ page }, info) => {
  // Each project uses its own game, because both run against the same database.
  const title = `Zzy ${info.project.name}`;
  await addSale(title);

  // Visited before the purchase, so an outdated copy would be noticed later.
  await page.goto("/transactions");
  await expect(page).toHaveTitle("History | Game Shelf");
  const entries = page.getByRole(info.project.name === "desktop" ? "row" : "listitem");
  const entry = entries.filter({ hasText: title });
  await expect(entry).toHaveCount(1);
  await expect(entry).toContainText("Sold");
  await expect(entry).toContainText("Nintendo Switch");
  await expect(entry).toContainText("Rp100.000");
  await expect(entry).toContainText(/\d{1,2} \w+ \d{4}, \d{2}\.\d{2}/);

  await link(page, title).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  await page.getByRole("textbox", { name: "Your cash" }).fill("150.000");
  await page.getByRole("button", { name: "Buy" }).click();
  await link(page, "View history").click();
  await expect(link(page, "History")).toHaveAttribute("aria-current", "page");
  await expect(entry).toHaveCount(2);
  await expect(entry.first()).toContainText("Bought");
  await expect(entry.first()).toContainText("Rp120.000");

  await link(page, "Bought").click();
  await expect(page).toHaveURL("/transactions?type=bought");
  await expect(entry).toHaveCount(1);
  await expect(entry).toContainText("Rp120.000");
  await expect(link(page, "Bought")).toBeFocused();

  await page.reload();
  await expect(link(page, "Bought")).toHaveAttribute("aria-current", "page");
  await expect(entry).toHaveCount(1);

  await link(page, "Sold").click();
  await expect(entry).toContainText("Rp100.000");
  await expect(entry).toHaveCount(1);
  await link(page, "All").click();
  await expect(page).toHaveURL("/transactions");
  await expect(entry).toHaveCount(2);
});

test("long titles fit the history at every width", async ({ page }, info) => {
  const title = (info.project.name === "desktop" ? "W" : "M").repeat(100);
  await addSale(title);
  for (const width of [360, 640, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/transactions");
    await expect(link(page, title)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  }
});
