import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/store/product-card";
import { listConcerns, listProducts } from "@/modules/catalog/queries";

export const metadata: Metadata = { title: "Shop all | DiviSiri Shop" };

const chip = "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ concern?: string | string[] }>;
}) {
  const { concern } = await searchParams;
  const concerns = await listConcerns();
  const selected = concerns.find((item) => item.slug === concern);
  // An old or mistyped filter still lands on the products, with a note saying why.
  const unknownFilter = concern !== undefined && !selected;
  const products = await listProducts(selected?.slug);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">{selected?.name ?? "Shop all"}</h1>
      {unknownFilter && (
        <p role="status" className="mt-4 rounded-xl bg-slate-100 p-4 text-sm">
          That filter isn&apos;t available. Showing all products.
        </p>
      )}
      <p className="mt-2 text-slate-600">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>
      {/* Phones get one scrolling row, so products start higher up. */}
      <nav
        aria-label="Filter by concern"
        className="-mx-4 my-5 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {[{ slug: undefined, name: "All" }, ...concerns].map((item) => {
          const active = item.slug === selected?.slug;
          return (
            <Link
              key={item.slug ?? "all"}
              href={item.slug ? `/shop?concern=${item.slug}` : "/shop"}
              aria-current={active ? "page" : undefined}
              // In the phone row the chosen filter moves to the front, so it's never off screen.
              className={`${chip} ${active ? "border-brand bg-brand text-white max-sm:-order-1" : "border-slate-200 hover:border-slate-400 active:bg-slate-100"}`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
      {products.length > 0 ? <ProductGrid products={products} /> : <p>No products are available yet.</p>}
    </main>
  );
}
