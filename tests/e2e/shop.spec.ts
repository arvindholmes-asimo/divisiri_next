import { addButton, card, expect, test } from "./fixtures";

test("the home page leads into the shop", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Holistic Care.");
  await page.getByRole("link", { name: "Shop all products" }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByText("21 products", { exact: true })).toBeVisible();
});

test("a product without a price can't be added", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("button", { name: /^Add to cart/ })).toHaveCount(21);
  await expect(addButton(card(page, "charcoal-pro"))).toBeDisabled();
  await expect(addButton(card(page, "bonfortis-k2"))).toBeEnabled();
});

test("a category shows only its products", async ({ page }) => {
  await page.goto("/shop");
  await page
    .getByRole("navigation", { name: "Filter by concern" })
    .getByRole("link", { name: "Clinical / Medical Nutrition" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clinical / Medical Nutrition");
  await expect(page.getByText("3 products", { exact: true })).toBeVisible();
});

test("a product page shows its composition", async ({ page }) => {
  await page.goto("/shop");
  await card(page, "bonfortis-k2").getByRole("link", { name: /Bonfortis-K2/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bonfortis-K2");
  await expect(page.getByRole("table")).toContainText("Vitamin D3");
});

test("an unknown address shows the not-found page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("couldn't find that page");
});

test("no page scrolls sideways", async ({ page }) => {
  for (const path of ["/", "/shop", "/products/bonfortis-k2", "/cart"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
});
