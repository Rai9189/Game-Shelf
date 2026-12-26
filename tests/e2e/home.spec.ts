import { expect, test } from "@playwright/test";

test("home page opens", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Game Shelf");
  await expect(page.getByRole("heading", { name: "Catalog" })).toBeVisible();
});
