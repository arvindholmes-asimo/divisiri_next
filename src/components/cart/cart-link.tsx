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
      className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-control border border-muted px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-(--dur-short) ease-out hover:bg-paper-2 active:bg-paper-3"
    >
      {/* The count sits on the bag's corner. The link's own label already says it, so this is hidden from screen readers. */}
      <span className="relative mr-2" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
          <path d="M5.5 8h13l-1.1 12h-10.8L5.5 8Z" />
          <path d="M9 8V7a3 3 0 0 1 6 0v1" />
        </svg>
        {cart.count > 0 && (
          <span className="absolute -top-2 -right-3 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-ink tabular-nums">
            {cart.count > 99 ? "99+" : cart.count}
          </span>
        )}
      </span>
      <span>Cart</span>
      {/* The total needs room, so phones show only the bag and its count. */}
      {cart.count > 0 && <span className="hidden tabular-nums sm:inline">{rupees(cart.total)}</span>}
    </Link>
  );
}
