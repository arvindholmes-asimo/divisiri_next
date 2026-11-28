import type { Metadata } from "next";
import { CartContents } from "@/components/cart/cart-contents";
import { ProductGrid } from "@/components/store/product-card";
import { listProducts } from "@/modules/catalog/queries";
import { getCart } from "@/modules/checkout/cart";

export const metadata: Metadata = { title: "Cart | DiviSiri Shop" };

export default async function CartPage() {
  const cart = await getCart();
  // Suggestions are optional: if they can't be read, the empty cart still shows.
  const suggestions = !cart?.items.length
    ? await listProducts().then(
        (products) => products.slice(0, 4),
        (reason: unknown) => {
          console.error("Cart suggestions could not be loaded", reason);
          return [];
        },
      )
    : [];

  // The lines and totals come from the shared cart state, which the store layout fills.
  return (
    <CartContents
      suggestions={
        suggestions.length > 0 && (
          <section aria-labelledby="cart-suggestions" className="mt-10">
            <h2 id="cart-suggestions" className="font-display mb-4 text-xl font-bold">
              From the shop
            </h2>
            <ProductGrid products={suggestions} />
          </section>
        )
      }
    />
  );
}
