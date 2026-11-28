import type { Metadata } from "next";
import Link from "next/link";
import { primaryButton, textButton } from "@/components/checkout/styles";
import { Totals, rupees } from "@/components/checkout/summary";
import { ProductGrid } from "@/components/store/product-card";
import { listProducts } from "@/modules/catalog/queries";
import { updateLine } from "@/modules/checkout/actions";
import { getCart } from "@/modules/checkout/cart";
import { messages } from "@/modules/checkout/validation";

export const metadata: Metadata = { title: "Cart | DiviSiri Shop" };

export default async function CartPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, cart] = await Promise.all([searchParams, getCart()]);
  const items = cart?.items ?? [];
  const empty = items.length === 0;
  // Suggestions are optional: if they can't be read, the empty cart still shows.
  const suggestions = empty
    ? await listProducts().then(
        (products) => products.slice(0, 4),
        (reason: unknown) => {
          console.error("Cart suggestions could not be loaded", reason);
          return [];
        },
      )
    : [];

  return (
    <main className={`mx-auto px-4 py-10 ${empty ? "max-w-6xl" : "max-w-3xl"}`}>
      <h1 className="font-display text-3xl font-bold">Your cart</h1>
      {error && messages[error] && (
        <p role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
          {messages[error]}
        </p>
      )}
      {!cart || items.length === 0 ? (
        <>
          <p className="mt-6">
            Your cart is empty.{" "}
            <Link href="/shop" className="text-brand font-semibold">
              Browse all products
            </Link>
          </p>
          {suggestions.length > 0 && (
            <section aria-labelledby="cart-suggestions" className="mt-10">
              <h2 id="cart-suggestions" className="font-display mb-4 text-xl font-bold">
                From the shop
              </h2>
              <ProductGrid products={suggestions} />
            </section>
          )}
        </>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-slate-200">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <Link href={`/products/${item.product_handle}`} className="font-semibold">
                    {item.product_title}
                  </Link>
                  <p className="text-sm text-slate-600">
                    {rupees(item.unit_price)} each · {rupees(item.total)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <form action={updateLine} className="flex items-center gap-2">
                    <input type="hidden" name="line_id" value={item.id} />
                    <label className="text-sm">
                      <span className="sr-only">Quantity of {item.product_title}</span>
                      <input
                        type="number"
                        name="quantity"
                        min={1}
                        max={10}
                        required
                        defaultValue={item.quantity}
                        key={item.quantity}
                        className="w-16 rounded-lg border border-slate-300 px-2 py-1"
                      />
                    </label>
                    <button type="submit" className={`${textButton} font-semibold`}>
                      Update
                    </button>
                  </form>
                  <form action={updateLine}>
                    <input type="hidden" name="line_id" value={item.id} />
                    <input type="hidden" name="quantity" value="0" />
                    <button type="submit" className={`${textButton} text-slate-600`}>
                      Remove<span className="sr-only"> {item.product_title}</span>
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <Totals cart={cart} />
          </div>
          <Link href="/checkout" className={`${primaryButton} mt-6 inline-block`}>
            Checkout
          </Link>
        </>
      )}
    </main>
  );
}
