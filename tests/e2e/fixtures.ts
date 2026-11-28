// Shared setup and the few actions the browser tests repeat.
import { writeFileSync } from "node:fs";
import { expect, test as base, type Locator, type Page, type Response } from "@playwright/test";

export { expect };

// Takes the place of Razorpay's payment window. It records what the shop asked to open.
const PAYMENT_WINDOW = `
  window.__opened = 0;
  window.Razorpay = class {
    constructor(options) { window.__payment = options; }
    open() { window.__opened += 1; }
  };`;

// Safari's engine reports a page error when the test leaves a page while Next.js is still
// preloading links (the `_rsc` requests). Checked: no request fails, there are none if the
// test waits first, and clicking through the shop still works. Only this message is ignored.
// WebKit splits the text at its first colon into the error's name and message, so the
// whole error is matched.
const CANCELLED_PRELOAD = /^(Error: )?Fetch API cannot load http.*[?&]_rsc=\S+ due to access control checks\.$/;

// Keeps a page inside this machine, and fails the test on any script error.
export async function guard(page: Page, errors: string[]) {
  page.on("pageerror", (error) => {
    if (!CANCELLED_PRELOAD.test(String(error))) errors.push(String(error));
  });
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) =>
      route.request().url() === "https://checkout.razorpay.com/v1/checkout.js"
        ? route.fulfill({ contentType: "application/javascript", body: PAYMENT_WINDOW })
        : route.abort(),
  );
}

export const test = base.extend<{ noErrors: void }>({
  noErrors: [
    async ({ page }, provide) => {
      const errors: string[] = [];
      await guard(page, errors);
      await provide();
      expect(errors, "script errors on the page").toEqual([]);
    },
    { auto: true },
  ],
});

// Shop pages and cart changes go through server actions. Waiting for the answer, not
// for a fixed time, keeps the tests steady.
const isServerAction = (response: Response) =>
  response.request().method() === "POST" && !!response.request().headers()["next-action"];

export async function afterServer(page: Page, act: () => Promise<unknown>) {
  const done = page.waitForResponse(isServerAction);
  await act();
  await (await done).finished();
}

export const card = (page: Page, slug: string) =>
  page.getByRole("listitem").filter({ has: page.locator(`a[href="/products/${slug}"]`) });

export const addButton = (scope: Locator) => scope.getByRole("button", { name: /^Add to cart/ });
export const plus = (scope: Locator) => scope.getByRole("button", { name: /^One more/ });
export const minus = (scope: Locator) => scope.getByRole("button", { name: /^(One fewer|Remove)\b/ }).first();
export const quantity = (scope: Locator) =>
  scope.getByRole("group", { name: /^Quantity of/ }).locator("span.tabular-nums");

// The header link is named "Cart, 2 items, ₹600.6" on every screen size.
export const cartLink = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Cart/ });

export async function add(page: Page, slug: string) {
  await afterServer(page, () => addButton(card(page, slug)).click());
  await expect(quantity(card(page, slug))).toHaveText("1");
}

export const buyer = {
  Email: "tester@example.com",
  "Mobile number": "+91 98765-43210",
  "First name": "Test",
  "Last name": "Buyer",
  Address: "1 Test Road",
  City: "Hyderabad",
  State: "Telangana",
  "PIN code": "500100",
};

export async function fillDetails(page: Page, values: Partial<typeof buyer> = buyer) {
  for (const [label, value] of Object.entries(values)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
}

export const submitDetails = (page: Page) =>
  afterServer(page, () => page.getByRole("button", { name: "Continue to payment" }).click());

type PaymentWindow = { order_id: string; amount: number; currency: string; key: string };
type Shop = Window & { __opened?: number; __payment?: PaymentWindow & { handler(): void } };

export async function openPayment(page: Page): Promise<PaymentWindow> {
  const before = await page.evaluate(() => (window as Shop).__opened ?? 0);
  await page.getByRole("button", { name: "Pay online" }).click();
  await page.waitForFunction((count) => ((window as Shop).__opened ?? 0) > count, before);
  await expect(page.getByRole("button", { name: "Pay online" })).toBeEnabled();
  return page.evaluate(() => {
    const { order_id, amount, currency, key } = (window as Shop).__payment!;
    return { order_id, amount, currency, key };
  });
}

// What the payment window does when it says the payment worked.
export const claimSuccess = (page: Page) =>
  afterServer(page, () => page.evaluate(() => (window as Shop).__payment!.handler()));

// Makes the fake Razorpay report a captured payment for this order.
export function recordPayment({ order_id, amount }: PaymentWindow, paid = amount) {
  writeFileSync(
    `${process.env.E2E_DIR}/paid/${order_id}.json`,
    JSON.stringify({ id: `pay_FAKE_${order_id}`, order_id, amount: paid, currency: "INR", status: "captured" }),
  );
}
