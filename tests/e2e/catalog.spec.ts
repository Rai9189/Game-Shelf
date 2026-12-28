import { expect, test } from "@playwright/test";

// 99 games at first. The sell tests add a few to the same database.
const ALL_GAMES = /^(99|10\d) games$/;

test("search and filters narrow the catalog and survive a reload", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Game Shelf");
  await expect(page.getByRole("status")).toHaveText(ALL_GAMES);

  await page.getByRole("searchbox", { name: "Search" }).fill("witcher");
  await expect(page.getByRole("status")).toHaveText("2 games");
  await page.getByLabel("Console").selectOption("PS4");
  await expect(page.getByRole("status")).toHaveText("1 game");

  await page.reload();
  await expect(page.getByRole("status")).toHaveText("1 game");
  await expect(page.getByRole("searchbox", { name: "Search" })).toHaveValue("witcher");
  await expect(page.getByLabel("Console")).toHaveValue("PS4");
});

test("an empty result can be cleared", async ({ page }) => {
  await page.goto("/?q=zzzz&genre=RPG");
  await expect(page.getByText("No games match your search.")).toBeVisible();

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page.getByRole("status")).toHaveText(ALL_GAMES);
  await expect(page.getByRole("searchbox", { name: "Search" })).toHaveValue("");
  await expect(page.getByLabel("Genre")).toHaveValue("");
});

test("a card opens the game and going back restores the search", async ({ page }) => {
  await page.goto("/?q=witcher+ps4");
  // Clicks the card away from the title, because the whole card is a link.
  await page.getByRole("article").getByText("CD Projekt").click({ force: true });

  await expect(page).toHaveURL(/\/games\/\d+$/);
  await expect(page).toHaveTitle("The Witcher 3 (PS4) | Game Shelf");
  await expect(page.getByRole("heading", { level: 1, name: "The Witcher 3" })).toBeVisible();
  // By role, because Next.js keeps the previous page in the DOM, hidden.
  await expect(page.getByRole("article")).toContainText("Rp300.000");

  await page.goBack();
  await expect(page.getByRole("searchbox", { name: "Search" })).toHaveValue("witcher ps4");
  await expect(page.getByRole("status")).toHaveText("1 game");
});

for (const path of ["/games/999999", "/games/abc", "/missing"]) {
  test(`${path} shows the not found page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Back to catalog" }).click();
    await expect(page.getByRole("status")).toHaveText(ALL_GAMES);
  });
}

test("no page scrolls sideways at 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText(ALL_GAMES);
  expect(await overflow()).toBe(0);

  await page.getByRole("article").first().getByRole("link").click();
  await expect(page.getByText("Released")).toBeVisible();
  expect(await overflow()).toBe(0);
});
