import { describe, expect, it } from "vitest";
import { filterRows, imageUrl, toRow } from "../../src/admin/lib/product-rows";

const product = (metadata: Record<string, unknown> | null, amounts: [string, number][] = []) => ({
  id: "prod_1",
  title: "Sample",
  handle: "sample",
  status: "published",
  metadata,
  variants: [{ prices: amounts.map(([currency_code, amount]) => ({ currency_code, amount })) }],
});

describe("toRow", () => {
  it("reads the rupee price and the product particulars", () => {
    const row = toRow(
      product(
        { mrpInr: 750, precautions: "Take care.", review_open: false, benefits: ["One"] },
        [["usd", 9], ["inr", 699]],
      ),
    );
    expect(row).toMatchObject({ priceInr: 699, mrpInr: 750, precautions: "Take care.", review: "no-note" });
    expect(row.benefits).toEqual(["One"]);
  });

  it("treats missing data as missing, and an unknown review state as not cleared", () => {
    const row = toRow(product(null));
    expect(row).toMatchObject({ priceInr: null, mrpInr: null, precautions: "", review: "unknown" });
    expect(row.composition).toEqual([]);
  });

  it("ignores values of the wrong type instead of showing them", () => {
    const row = toRow(product({ mrpInr: "750", benefits: "One", composition: [{ name: 1 }], review_open: "no" }));
    expect(row).toMatchObject({ mrpInr: null, benefits: [], composition: [], review: "unknown" });
  });
});

describe("imageUrl", () => {
  it("puts the storefront address in front of a stored path", () => {
    expect(imageUrl("/products/a.webp", "https://shop.example/")).toBe("https://shop.example/products/a.webp");
  });
  it("keeps a full address and shows nothing when there is no thumbnail", () => {
    expect(imageUrl("https://cdn.example/a.webp", "https://shop.example")).toBe("https://cdn.example/a.webp");
    expect(imageUrl(null)).toBe("");
  });
});

describe("filterRows", () => {
  const rows = [
    toRow(product({ position: 2, category: "Immunity", precautions: "x", review_open: false }, [["inr", 5]])),
    toRow({ ...product({ position: 1, precautions: "", review_open: true }), id: "prod_2", title: "Other" }),
  ];

  it("keeps catalogue order", () => {
    expect(filterRows(rows, "", "all").map((row) => row.name)).toEqual(["Other", "Sample"]);
  });

  it("searches name and category without regard to case", () => {
    expect(filterRows(rows, " immun ", "all").map((row) => row.name)).toEqual(["Sample"]);
  });

  it.each(["no-price", "no-precaution", "review"] as const)("filters %s", (filter) => {
    expect(filterRows(rows, "", filter).map((row) => row.name)).toEqual(["Other"]);
  });
});
