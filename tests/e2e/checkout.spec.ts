import type { Page } from "@playwright/test";
import {
  add, afterServer, buyer, cartLink, claimSuccess, expect, fillDetails, guard, openPayment, plus,
  recordPayment, submitDetails, test,
} from "./fixtures";

// Test prices: Bonfortis-K2 ₹499.5, CordyVital ₹101.1, DailyVit ₹100, delivery ₹50.
async function toCheckout(page: Page, ...slugs: string[]) {
  await page.goto("/shop");
  for (const slug of slugs) await add(page, slug);
  await cartLink(page).click();
  await page.getByRole("main").getByRole("link", { name: "Checkout" }).click();
  await expect(page.getByLabel("Email")).toBeVisible();
}

async function toPayment(page: Page, ...slugs: string[]) {
  await toCheckout(page, ...slugs);
  await fillDetails(page);
  await submitDetails(page);
  await expect(page).toHaveURL(/step=pay$/);
}

test("a mistake keeps what was typed and points at the field", async ({ page }) => {
  await toCheckout(page, "dailyvit");
  const typed = { ...buyer, "Mobile number": "12345", "PIN code": "50010" };
  await fillDetails(page, typed);
  await submitDetails(page);

  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Check the highlighted details.");
  await expect(page.getByText("Enter a 10-digit mobile number.")).toBeVisible();
  await expect(page.getByText("Enter a 6-digit PIN code.")).toBeVisible();
  await expect(page.getByLabel("Mobile number", { exact: false })).toBeFocused();
  for (const [label, value] of Object.entries(typed)) {
    await expect(page.locator("label", { hasText: new RegExp(`^${label}$`) }).locator("input")).toHaveValue(value);
  }
});

test("an order is placed only once Razorpay confirms the full payment", async ({ page, browser }) => {
  await toPayment(page, "bonfortis-k2", "cordyvital");
  const totals = page.getByRole("main").locator("dl");
  await expect(totals).toContainText("₹50");
  await expect(totals).toContainText("₹650.6");

  const payment = await openPayment(page);
  expect(payment).toMatchObject({ amount: 65060, currency: "INR" });
  expect(payment.key).toMatch(/^rzp_test_/);
  // Closed without paying, then tried again: the same payment order is used.
  expect((await openPayment(page)).order_id).toBe(payment.order_id);

  const unconfirmed = page.getByText("We couldn't confirm a payment yet.");
  await claimSuccess(page);
  await expect(unconfirmed).toBeVisible();
  await expect(page).toHaveURL(/step=pay$/);

  recordPayment(payment, payment.amount - 100);
  await claimSuccess(page);
  await expect(unconfirmed).toBeVisible();
  await expect(page).toHaveURL(/step=pay$/);

  recordPayment(payment);
  await claimSuccess(page);
  await expect(page).toHaveURL(/\/order\/placed$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Order #\d+ placed$/);
  await expect(page.getByRole("main")).toContainText("Total ₹650.6");
  await expect(cartLink(page)).toHaveAccessibleName("Cart");

  // The order belongs to the browser that paid for it.
  const stranger = await browser.newContext();
  const other = await stranger.newPage();
  const errors: string[] = [];
  await guard(other, errors);
  await other.goto(page.url());
  await expect(other.getByRole("heading", { level: 1 })).toHaveText("No recent order");
  expect(errors).toEqual([]);
  await stranger.close();

  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/cart$/);
});

test("changing the cart makes a new payment order, and a late payment can be confirmed", async ({ page }) => {
  await toPayment(page, "dailyvit");
  const old = await openPayment(page);
  expect(old.amount).toBe(15000);

  await page.goto("/cart");
  await afterServer(page, () => plus(page.getByRole("main").getByRole("listitem").first()).click());
  await page.goto("/checkout");
  await submitDetails(page); // the saved details are already filled in
  await expect(page).toHaveURL(/step=pay$/);
  const fresh = await openPayment(page);
  expect(fresh.order_id).not.toBe(old.order_id);
  expect(fresh.amount).toBe(25000);

  recordPayment(fresh);
  await afterServer(page, () => page.getByRole("button", { name: "I've already paid" }).click());
  await expect(page).toHaveURL(/\/order\/placed$/);
});
