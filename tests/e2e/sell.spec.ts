import { expect, test, type Page } from "@playwright/test";

const field = (page: Page, name: string) => page.getByLabel(name, { exact: true });
const press = (page: Page, name: string) => page.getByRole("button", { name }).click();

async function fillGame(page: Page, title: string, console: string, price: string) {
  await field(page, "Title").fill(title);
  await field(page, "Console").selectOption(console);
  await field(page, "Genre").selectOption("Metroidvania");
  await field(page, "Publisher").fill("Test Studio");
  await field(page, "Release year").fill("2017");
  await field(page, "Your price").fill(price);
}

test("a visitor fixes mistakes, sells a new game and finds it in the store", async ({ page }, info) => {
  // Each project sells its own game, because both run against the same database.
  const title = `Zzz ${info.project.name}`;
  await page.goto("/");
  await page.getByRole("link", { name: "Sell a Game" }).click();
  await expect(page).toHaveTitle("Sell a Game | Game Shelf");
  await expect(page.getByRole("link", { name: "Sell a Game" })).toHaveAttribute("aria-current", "page");

  await press(page, "Continue");
  for (const message of [
    "Enter the game title.",
    "Choose a console.",
    "Choose a genre.",
    "Enter the publisher.",
    "Enter a year from 1970",
    "Enter an amount, such as 300.000.",
  ]) {
    await expect(page.getByText(message)).toBeVisible();
  }
  await expect(field(page, "Title")).toBeFocused();

  await fillGame(page, title, "PC", "100.00");
  await press(page, "Continue");
  await expect(field(page, "Your price")).toBeFocused();
  await expect(field(page, "Title")).toHaveValue(title);
  await expect(field(page, "Console")).toHaveValue("PC");

  await field(page, "Your price").fill("100.000");
  await press(page, "Continue");
  await expect(page.getByRole("heading", { name: "Check your sale" })).toBeFocused();
  await expect(page.getByRole("article")).toContainText("Store priceRp120.000");
  await expect(page.getByText("We already sell this game")).toBeHidden();

  await press(page, "Edit");
  await expect(field(page, "Genre")).toHaveValue("Metroidvania");
  await expect(page.getByText("we'll sell it for Rp120.000")).toBeVisible();
  await press(page, "Continue");
  await press(page, "Confirm sale");
  await expect(page.getByText("Sale complete.")).toBeVisible();
  await expect(page.getByText("You receive Rp100.000.")).toBeVisible();

  await page.getByRole("link", { name: "View game" }).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  await expect(page.getByRole("article")).toContainText("Rp120.0001 in stock");

  // A finished sale is not shown again.
  await page.goBack();
  await expect(field(page, "Title")).toHaveValue("");
});

test("a known game keeps its price and details", async ({ page }, info) => {
  const console = info.project.name === "desktop" ? "PS4" : "Xbox One";
  const search = `/?q=${encodeURIComponent(`elden ${console}`)}`;
  await page.goto(search);
  await expect(page.getByRole("article")).toContainText("1 in stock");

  await page.getByRole("link", { name: "Sell a Game" }).click();
  await fillGame(page, "elden ring", console, "50000");
  await press(page, "Continue");
  await expect(
    page.getByText("We already sell this game, so its store price stays the same."),
  ).toBeVisible();
  const summary = page.getByRole("article");
  await expect(summary).toContainText("Elden Ring");
  await expect(summary).toContainText("Action RPG, 2022");
  await expect(summary).toContainText("FromSoftware");
  await expect(summary).toContainText("Store priceRp700.000");
  await press(page, "Confirm sale");
  await expect(page.getByText("You receive Rp50.000.")).toBeVisible();

  await page.goBack();
  await expect(page.getByRole("article")).toContainText("2 in stock");
});

test("a failed connection keeps the sale", async ({ page }) => {
  await page.goto("/sell");
  await fillGame(page, "Never sold", "PC", "100000");
  await press(page, "Continue");
  await page.route("**/sell", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await press(page, "Confirm sale");
  await expect(page.getByText("We couldn't complete your sale. Try again.")).toBeVisible();
  await press(page, "Edit");
  await expect(field(page, "Title")).toHaveValue("Never sold");
});

test("the sell page fits 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/sell");
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await overflow()).toBe(0);

  await fillGame(page, "W".repeat(100), "Nintendo Switch", "100.000.000");
  await press(page, "Continue");
  await expect(page.getByRole("button", { name: "Confirm sale" })).toBeVisible();
  expect(await overflow()).toBe(0);
});
