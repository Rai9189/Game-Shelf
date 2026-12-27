import { expect, test, type Page } from "@playwright/test";
import { and, eq } from "drizzle-orm";
import { createDatabase } from "@/db/client";
import { games } from "@/db/schema";

// Each project buys its own copy, because both run against the same database.
const CONSOLES = { desktop: "PS4", mobile: "Xbox One" } as const;
const consoleFor = (project: string) => CONSOLES[project as keyof typeof CONSOLES];

const cash = (page: Page) => page.getByRole("textbox", { name: "Your cash" });
const buy = (page: Page) => page.getByRole("button", { name: "Buy" }).click();

async function openGame(page: Page, search: string) {
  await page.goto(`/?q=${encodeURIComponent(search)}`);
  await page.getByRole("article").getByRole("link").click();
  await expect(cash(page)).toBeVisible();
}

test("a visitor corrects the cash, buys the last unit and sees the change", async ({ page }, info) => {
  await openGame(page, `witcher ${consoleFor(info.project.name)}`);

  await cash(page).fill("abc");
  await buy(page);
  await expect(page.getByText("Enter an amount, such as 300.000.")).toBeVisible();
  await expect(cash(page)).toHaveValue("abc");
  await expect(cash(page)).toBeFocused();

  await cash(page).fill("250000");
  await buy(page);
  await expect(page.getByText("You need Rp50.000 more.")).toBeVisible();
  await expect(cash(page)).toHaveValue("250000");

  await cash(page).fill("500.000");
  await buy(page);
  await expect(page.getByText("Purchase complete.")).toBeVisible();
  await expect(page.getByText("Your change is Rp200.000.")).toBeVisible();
  await expect(page.getByRole("article")).toContainText("Sold out");
  await expect(cash(page)).toBeHidden();

  // The catalog and a second visit show the new stock, without the old result.
  await page.goBack();
  await expect(page.getByRole("article")).toContainText("Sold out");
  await page.getByRole("article").getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Purchase complete.")).toBeHidden();
  await expect(cash(page)).toBeHidden();
});

test("a price change and a faster buyer are explained", async ({ page, context }, info) => {
  const title = info.project.name === "desktop" ? "Horizon Forbidden West" : "Elden Ring";
  await openGame(page, `${title} PS5`);

  const db = createDatabase("file:./data/e2e.db");
  await db
    .update(games)
    .set({ price: 750_000 })
    .where(and(eq(games.title, title), eq(games.console, "PS5")));
  db.$client.close();

  await cash(page).fill("800000");
  await buy(page);
  await expect(
    page.getByText("The price is now Rp750.000. Press Buy again to accept it."),
  ).toBeVisible();
  await expect(cash(page)).toHaveValue("800000");

  const other = await context.newPage();
  await openGame(other, `${title} PS5`);
  await cash(other).fill("750000");
  await buy(other);
  await expect(other.getByText("Your change is Rp0.")).toBeVisible();

  await buy(page);
  await expect(page.getByText("Sorry, this game just sold out.")).toBeVisible();
  await expect(cash(page)).toBeHidden();
});

test("a failed connection keeps the cash", async ({ page }) => {
  await openGame(page, "hades");
  await cash(page).fill("900000");
  await page.route("**/games/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await buy(page);
  await expect(page.getByText("We couldn't complete your purchase. Try again.")).toBeVisible();
  await expect(cash(page)).toHaveValue("900000");
});
