"use client";

import Link from "next/link";
import { primaryButton, textButton } from "@/components/checkout/styles";
import { Totals, rupees } from "@/components/checkout/summary";
import { isPendingLine, type CartLine } from "@/modules/checkout/cart-state";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

function Line({ line }: { line: CartLine }) {
  const { setQuantity, failureFor } = useCart();
  // A new line has no server id yet, so it can't be changed for a moment.
  const waiting = isPendingLine(line);
  const problem = failureFor(line.id);

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div>
        <Link href={`/products/${line.slug}`} className="font-semibold">
          {line.name}
        </Link>
        <p className="text-sm text-ink-2">{rupees(line.unitPrice)} each</p>
      </div>
      <div className="flex items-center gap-4">
        <QuantityStepper
          name={line.name}
          quantity={line.quantity}
          min={1}
          waiting={waiting}
          onChange={(quantity) => setQuantity(line.id, quantity)}
          className="w-32"
        />
        <p className="min-w-20 text-right font-semibold tabular-nums">{rupees(line.total)}</p>
        <button
          type="button"
          className={`${textButton} min-h-11 text-ink-2`}
          disabled={waiting}
          onClick={() => setQuantity(line.id, 0)}
        >
          Remove<span className="sr-only"> {line.name}</span>
        </button>
      </div>
      {problem && <p className="w-full text-sm font-semibold text-notice-ink">{problem}</p>}
    </li>
  );
}

// `suggestions` is rendered by the server and shown only while the cart is empty.
export function CartContents({ suggestions }: { suggestions: React.ReactNode }) {
  const { cart, isPending, failure } = useCart();
  const empty = cart.lines.length === 0;
  const updating = isPending();

  return (
    <main className={`mx-auto px-4 py-10 ${empty ? "max-w-6xl" : "max-w-3xl"}`}>
      <h1 className="text-3xl">Your cart</h1>
      {failure && (
        <p role="alert" className="mt-4 rounded-control border border-notice-edge bg-notice p-4 text-sm text-notice-ink">
          {failure}
        </p>
      )}
      {empty ? (
        <>
          <p className="mt-6">
            Your cart is empty.{" "}
            <Link href="/shop" className="font-semibold text-accent underline-offset-4 hover:underline">
              Browse all products
            </Link>
          </p>
          {suggestions}
        </>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-rule">
            {cart.lines.map((line) => (
              // Keyed by product, so a new line keeps its place when its real id arrives.
              <Line key={line.slug} line={line} />
            ))}
          </ul>
          <div className="mt-4" aria-busy={updating}>
            <Totals cart={cart} />
          </div>
          <p className="mt-2 min-h-5 text-sm text-ink-2">{updating ? "Updating your cart…" : ""}</p>
          {updating ? (
            // Checkout waits until the server has the same cart as the screen.
            <button type="button" disabled className={`${primaryButton} mt-4`}>
              Checkout
            </button>
          ) : (
            <Link href="/checkout" className={`${primaryButton} mt-4 inline-block`}>
              Checkout
            </Link>
          )}
        </>
      )}
    </main>
  );
}
