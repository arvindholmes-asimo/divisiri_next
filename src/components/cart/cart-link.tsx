"use client";

import Link from "next/link";
import { rupees } from "@/components/checkout/summary";
import { useCart } from "./cart-provider";

export function CartLink() {
  const { cart } = useCart();
  const items = `${cart.count} ${cart.count === 1 ? "item" : "items"}`;
  return (
    <Link
      href="/cart"
      aria-label={cart.count > 0 ? `Cart, ${items}, ${rupees(cart.total)}` : "Cart"}
      // Kept at the end of the logo row, where a growing count can't wrap the menu.
      className="hover:text-brand ml-auto py-3 text-sm font-semibold whitespace-nowrap"
    >
      Cart
      {cart.count > 0 && (
        <>
          {" "}
          ({cart.count})
          {/* The total needs room, so phones show only the count. */}
          <span className="hidden sm:inline"> {rupees(cart.total)}</span>
        </>
      )}
    </Link>
  );
}
