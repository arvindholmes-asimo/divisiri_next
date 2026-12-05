// The cart as the screen sees it, and how it changes while the server is still working.
// Plain data and pure functions, so both the server and the browser can use them.
import type { Cart } from "./cart";

export const MAX_QUANTITY = 10;

export const cartMessages = {
  add: "That product couldn't be added. It may not be available for sale.",
  limit: `You can add up to ${MAX_QUANTITY} of each product.`,
  update: "Your cart couldn't be updated. Please try again.",
  server: "Something went wrong. Check your connection and try again.",
} as const;

export type CartProblem = keyof typeof cartMessages;
export type CartResult = { ok: true } | { ok: false; problem: CartProblem };

export type CartLine = {
  id: string;
  slug: string;
  name: string;
  quantity: number;
  // Money is in rupees, as Medusa sends it.
  unitPrice: number;
  total: number;
};

export type CartView = {
  lines: CartLine[];
  count: number;
  itemTotal: number;
  shippingTotal: number;
  total: number;
  hasShipping: boolean;
};

export type CartChange =
  | { type: "add"; slug: string; name: string; unitPrice: number }
  | { type: "set"; lineId: string; quantity: number };

export const emptyCart: CartView = {
  lines: [], count: 0, itemTotal: 0, shippingTotal: 0, total: 0, hasShipping: false,
};

// A line the browser is showing before the server has given it an id.
export const isPendingLine = (line: CartLine) => line.id.startsWith("pending-");

type ServerCart = Pick<Cart, "items" | "item_total" | "shipping_total" | "total" | "shipping_methods">;

// Only what the screen shows is sent to the browser, never the whole cart record.
export function toCartView(cart: ServerCart | null): CartView {
  if (!cart || cart.items.length === 0) return emptyCart;
  // The server's order changes between requests, so lines are kept oldest first.
  const added = (item: ServerCart["items"][number]) => `${item.created_at ?? ""} ${item.id}`;
  const lines = [...cart.items].sort((a, b) => added(a).localeCompare(added(b))).map((item) => ({
    id: item.id,
    slug: item.product_handle,
    name: item.product_title,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unit_price),
    total: Number(item.total),
  }));
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    itemTotal: Number(cart.item_total),
    shippingTotal: Number(cart.shipping_total),
    total: Number(cart.total),
    hasShipping: !!cart.shipping_methods?.length,
  };
}

export const quantityOf = (cart: CartView, slug: string) =>
  cart.lines.reduce((sum, line) => (line.slug === slug ? sum + line.quantity : sum), 0);

// Sums are done in whole paise, so repeated changes don't drift.
const paise = (rupees: number) => Math.round(rupees * 100);

// A guess shown until the server answers. The server's cart always replaces it.
export function applyChange(cart: CartView, change: CartChange): CartView {
  const line = cart.lines.find((item) =>
    change.type === "add" ? item.slug === change.slug : item.id === change.lineId,
  );
  if (change.type === "set" && !line) return cart;

  const before = line?.quantity ?? 0;
  const after = change.type === "add" ? Math.min(before + 1, MAX_QUANTITY) : change.quantity;
  if (after === before) return cart;

  let changed: CartLine;
  if (line) {
    changed = { ...line, quantity: after, total: (paise(line.unitPrice) * after) / 100 };
  } else if (change.type === "add") {
    const { slug, name, unitPrice } = change;
    changed = { id: `pending-${slug}`, slug, name, quantity: after, unitPrice, total: unitPrice };
  } else {
    return cart;
  }

  const lines = !line
    ? [...cart.lines, changed]
    : cart.lines.flatMap((item) => (item.id !== line.id ? [item] : after === 0 ? [] : [changed]));
  if (lines.length === 0) return emptyCart;

  const difference = paise(changed.total) - paise(line?.total ?? 0);
  return {
    ...cart,
    lines,
    count: cart.count + after - before,
    itemTotal: (paise(cart.itemTotal) + difference) / 100,
    total: (paise(cart.total) + difference) / 100,
  };
}
