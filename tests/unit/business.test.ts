import { describe, expect, it } from "vitest";
import { TODO, business, missingBusinessFields } from "@/lib/business";

describe("missingBusinessFields", () => {
  it("lists only the details that are still to be filled", () => {
    expect(missingBusinessFields({ a: "Real value", b: TODO, c: TODO })).toEqual(["b", "c"]);
  });

  it("returns nothing once every detail is filled", () => {
    expect(missingBusinessFields({ a: "x", b: "y" })).toEqual([]);
  });

  it("knows the company names come from the catalogue, not from a placeholder", () => {
    expect(business.legalName).not.toBe(TODO);
    expect(business.manufacturer).not.toBe(TODO);
  });
});
