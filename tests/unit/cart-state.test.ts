import { describe, expect, it } from "vitest";
import { MAX_QUANTITY, applyChange, emptyCart, quantityOf, toCartView } from "@/modules/checkout/cart-state";

const item = (slug: string, quantity: number, unitPrice: number) => ({
  id: `cali_${slug}`, product_handle: slug, product_title: slug.toUpperCase(), variant_title: "Pack",
  quantity, unit_price: unitPrice, total: unitPrice * quantity,
});

const cart = {
  items: [item("a", 2, 100.1), item("b", 1, 0.2)],
  item_total: 200.4, shipping_total: 0, total: 200.4, shipping_methods: [],
};

describe("toCartView", () => {
  it("is empty when there is no cart", () => {
    expect(toCartView(null)).toEqual(emptyCart);
  });

  it("keeps the server's money and counts units, not lines", () => {
    const view = toCartView(cart);
    expect(view).toMatchObject({ count: 3, itemTotal: 200.4, total: 200.4, hasShipping: false });
    expect(view.lines[0]).toEqual({ id: "cali_a", slug: "a", name: "A", quantity: 2, unitPrice: 100.1, total: 200.2 });
  });

  // The server returns lines in no fixed order, so a line could move under the shopper's finger.
  it("keeps lines in the order they were added, however the server sends them", () => {
    const at = (slug: string, created_at: string) => ({ ...item(slug, 1, 10), created_at });
    const items = [
      at("c", "2026-01-01T10:00:02.000Z"),
      at("b", "2026-01-01T10:00:01.000Z"),
      at("a", "2026-01-01T10:00:00.000Z"),
    ];
    const slugs = (list: typeof items) => toCartView({ ...cart, items: list }).lines.map((line) => line.slug);
    expect(slugs(items)).toEqual(["a", "b", "c"]);
    expect(slugs([...items].reverse())).toEqual(["a", "b", "c"]);
    expect(items.map((entry) => entry.product_handle)).toEqual(["c", "b", "a"]);
  });
});

describe("applyChange", () => {
  const view = toCartView(cart);

  it("adds one more of a product already in the cart, to its existing line", () => {
    const next = applyChange(view, { type: "add", slug: "a", name: "A", unitPrice: 100.1 });
    expect(next.lines).toHaveLength(2);
    expect(next.lines[0]).toMatchObject({ quantity: 3, total: 300.3 });
    expect(next).toMatchObject({ count: 4, itemTotal: 300.5, total: 300.5 });
  });

  it("shows a new product as a line the server has not confirmed", () => {
    const next = applyChange(emptyCart, { type: "add", slug: "c", name: "C", unitPrice: 499 });
    expect(next.lines).toEqual([{ id: "pending-c", slug: "c", name: "C", quantity: 1, unitPrice: 499, total: 499 }]);
    expect(next).toMatchObject({ count: 1, itemTotal: 499, total: 499 });
  });

  it("never goes past the limit for one product", () => {
    const full = toCartView({ ...cart, items: [item("a", MAX_QUANTITY, 10)], item_total: 100, total: 100 });
    expect(applyChange(full, { type: "add", slug: "a", name: "A", unitPrice: 10 })).toEqual(full);
  });

  it("changes a quantity and removes the line at zero", () => {
    expect(applyChange(view, { type: "set", lineId: "cali_a", quantity: 5 })).toMatchObject({ count: 6, itemTotal: 500.7 });
    const removed = applyChange(view, { type: "set", lineId: "cali_a", quantity: 0 });
    expect(removed.lines.map((line) => line.id)).toEqual(["cali_b"]);
    expect(removed).toMatchObject({ count: 1, itemTotal: 0.2, total: 0.2 });
  });

  it("keeps a delivery charge in the total, and drops it with the last item", () => {
    const shipped = toCartView({ ...cart, shipping_total: 50, total: 250.4, shipping_methods: [{ id: "s" }] });
    expect(applyChange(shipped, { type: "set", lineId: "cali_a", quantity: 1 })).toMatchObject({ itemTotal: 100.3, total: 150.3 });
    const first = applyChange(shipped, { type: "set", lineId: "cali_a", quantity: 0 });
    expect(applyChange(first, { type: "set", lineId: "cali_b", quantity: 0 })).toEqual(emptyCart);
  });

  it("does not change the cart it was given", () => {
    const before = structuredClone(view);
    applyChange(view, { type: "set", lineId: "cali_a", quantity: 9 });
    expect(view).toEqual(before);
  });
});

describe("quantityOf", () => {
  it("counts one product in the cart", () => {
    expect(quantityOf(toCartView(cart), "a")).toBe(2);
    expect(quantityOf(toCartView(cart), "z")).toBe(0);
  });
});
