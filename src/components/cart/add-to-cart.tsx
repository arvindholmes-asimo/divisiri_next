"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { pushEcommerce } from "@/lib/analytics";
import { primaryButton } from "@/components/checkout/styles";
import { MAX_QUANTITY, isPendingLine } from "@/modules/checkout/cart-state";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

type Props = {
  slug: string;
  name: string;
  // Null means no approved price, so the button is shown but can't be used.
  pricePaise: number | null;
  variantId: string | null;
  // Smaller text and padding for product cards.
  compact?: boolean;
  className?: string;
};

// An "Add to cart" button that turns into a quantity control once the product is in the cart.
export function AddToCart({ slug, name, pricePaise, variantId, compact = false, className = "" }: Props) {
  const { cart, add, setQuantity, isPending, failureFor } = useCart();
  const line = cart.lines.find((item) => item.slug === slug);
  const forSale = pricePaise !== null && variantId !== null;
  const busy = isPending(slug);
  const problem = failureFor(slug) ?? (line ? failureFor(line.id) : null);

  // Pressing a control that then disappears would drop keyboard focus, so it is
  // handed to the control that takes its place.
  const addButton = useRef<HTMLButtonElement>(null);
  const plusButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"stepper" | "button" | null>(null);
  const inCart = !!line;
  useEffect(() => {
    if (focusNext.current === (inCart ? "stepper" : "button")) {
      (inCart ? plusButton : addButton).current?.focus({ preventScroll: true });
      focusNext.current = null;
    }
  }, [inCart]);

  return (
    <div className={`space-y-2 ${className}`}>
      {line ? (
        <QuantityStepper
          name={name}
          quantity={line.quantity}
          min={0}
          waiting={isPendingLine(line)}
          plusRef={plusButton}
          onChange={(quantity) => {
            if (quantity === 0) focusNext.current = "button";
            setQuantity(line.id, quantity);
          }}
        />
      ) : (
        <form
          action={() => {
            // Ignored while busy. The button stays enabled so keyboard focus isn't lost.
            if (!forSale || busy) return;
            if (document.activeElement === addButton.current) focusNext.current = "stepper";
            add({ slug, name, unitPrice: pricePaise / 100 });
            pushEcommerce("add_to_cart", {
              currency: "INR",
              value: pricePaise / 100,
              items: [{ item_id: slug, item_name: name, price: pricePaise / 100, quantity: 1 }],
            });
          }}
        >
          <button
            ref={addButton}
            type="submit"
            disabled={!forSale}
            aria-disabled={busy || undefined}
            className={`${primaryButton} h-11 w-full py-0! aria-disabled:cursor-wait aria-disabled:opacity-70 ${compact ? "px-2! text-sm" : ""}`}
          >
            {busy ? "Adding…" : "Add to cart"}
            <span className="sr-only">: {name}</span>
          </button>
        </form>
      )}
      {/* The space is held even when empty, so nothing moves when the control changes.
          Narrow cards need two lines for it. */}
      <p className="min-h-10 text-sm text-ink-2 sm:min-h-5">
        {line && (
          <>
            {line.quantity >= MAX_QUANTITY ? `Limit of ${MAX_QUANTITY}.` : "In your cart."}{" "}
            <Link href="/cart" className="font-semibold text-accent underline-offset-4 hover:underline">
              View cart
            </Link>
          </>
        )}
      </p>
      {problem && (
        <p role="alert" className="text-sm font-semibold text-notice-ink">
          {problem}
        </p>
      )}
    </div>
  );
}
