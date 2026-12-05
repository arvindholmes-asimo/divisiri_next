import { add, addButton, afterServer, card, cartLink, expect, guard, minus, plus, quantity, test } from "./fixtures";
import type { Page } from "@playwright/test";

const SLUG = "bonfortis-k2"; // ₹499.5 in the test prices

async function raiseToTen(page: Page) {
  for (let count = 2; count <= 10; count++) {
    await afterServer(page, () => plus(card(page, SLUG)).click());
    await expect(quantity(card(page, SLUG))).toHaveText(String(count));
  }
}

test("the button becomes a quantity control, and minus at 1 brings it back", async ({ page }) => {
  await page.goto("/shop");
  const product = card(page, SLUG);
  await addButton(product).scrollIntoViewIfNeeded();
  const before = (await addButton(product).boundingBox())!;
  await add(page, SLUG);
  await expect(addButton(product)).toHaveCount(0);
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 1 item, ₹499.5");
  // Nothing may move under the shopper's finger, and the control stays inside its card.
  const control = (await product.getByRole("group").boundingBox())!;
  const frame = (await product.boundingBox())!;
  expect(Math.abs(control.y - before.y)).toBeLessThanOrEqual(1);
  expect(control.x + control.width).toBeLessThanOrEqual(frame.x + frame.width + 1);

  await afterServer(page, () => minus(product).click());
  await expect(addButton(product)).toBeVisible();
  await expect(cartLink(page)).toHaveAccessibleName("Cart");
});

test("a double click adds only one", async ({ page }) => {
  await page.goto("/shop");
  await afterServer(page, () => addButton(card(page, SLUG)).dblclick());
  await page.reload();
  await expect(quantity(card(page, SLUG))).toHaveText("1");
});

test("quantities stay in step across pages and a reload, up to 10", async ({ page }) => {
  await page.goto("/shop");
  await add(page, SLUG);
  await raiseToTen(page);
  await expect(plus(card(page, SLUG))).toBeDisabled();
  await expect(card(page, SLUG)).toContainText("Limit of 10.");

  await page.goto(`/products/${SLUG}`);
  await expect(quantity(page.getByRole("main"))).toHaveText("10");
  await cartLink(page).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your cart");
  await expect(page.getByRole("main").locator("dl")).toContainText("₹4,995");
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 10 items, ₹4,995");
});

test("cart lines keep their order while quantities change", async ({ page }) => {
  await page.goto("/shop");
  for (const slug of [SLUG, "cordyvital", "dailyvit", "herbagut"]) await add(page, slug);
  await page.goto("/cart");
  const lines = page.getByRole("main").getByRole("listitem");
  const expected = ["Bonfortis-K2", "CordyVital", "DailyVit", "HerbaGut"];
  await expect(lines.getByRole("link")).toHaveText(expected);
  for (const row of [3, 0, 2]) {
    await afterServer(page, () => plus(lines.nth(row)).click());
    await page.reload();
    await expect(lines.getByRole("link")).toHaveText(expected);
  }
});

test("removing everything shows the empty cart with suggestions", async ({ page }) => {
  await page.goto("/shop");
  await add(page, SLUG);
  await page.goto("/cart");
  await afterServer(page, () => page.getByRole("main").getByRole("button", { name: "Remove Bonfortis-K2" }).click());
  await expect(page.getByRole("main")).toContainText("Your cart is empty.");
  await expect(page.getByRole("heading", { name: "From the shop" })).toBeVisible();
});

test("a change that can't reach the server is undone and explained", async ({ page, context }) => {
  await page.goto("/shop");
  await add(page, SLUG);
  await context.setOffline(true);
  await plus(card(page, SLUG)).click();
  await expect(card(page, SLUG).getByRole("alert")).toContainText("Check your connection");
  await expect(quantity(card(page, SLUG))).toHaveText("1");
  await context.setOffline(false);
});

test("an out-of-date tab can't take a product past the limit", async ({ page, context }) => {
  await page.goto(`/products/${SLUG}`);
  // This tab is opened while the cart is empty, so it keeps showing "Add to cart".
  const stale = await context.newPage();
  const errors: string[] = [];
  await guard(stale, errors);
  await stale.goto(`/products/${SLUG}`);

  await page.goto("/shop");
  await add(page, SLUG);
  await raiseToTen(page);

  await afterServer(stale, () => addButton(stale.getByRole("main")).click());
  await expect(stale.getByRole("main").getByRole("alert")).toHaveText("You can add up to 10 of each product.");
  // The refusal also brings the tab up to date.
  await expect(quantity(stale.getByRole("main"))).toHaveText("10");
  expect(errors).toEqual([]);
});

test("keyboard focus follows the control that replaces the one pressed", async ({ page }) => {
  await page.goto("/shop");
  const product = card(page, SLUG);
  await addButton(product).focus();
  await afterServer(page, () => page.keyboard.press("Enter"));
  await expect(plus(product)).toBeFocused();
  await minus(product).focus();
  await afterServer(page, () => page.keyboard.press("Enter"));
  await expect(addButton(product)).toBeFocused();
});
