import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackEvent } from "@/components/analytics/track-event";
import { AddToCart } from "@/components/cart/add-to-cart";
import { Price } from "@/components/store/product-card";
import { formatPaise } from "@/lib/money";
import { getProduct } from "@/modules/catalog/queries";
import catalog from "../../../../../catalog/catalog.json";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return { title: product ? `${product.name} | DiviSiri Shop` : "Product not found" };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-title">{title}</h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-ink-2">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const medical = /medical/i.test(product.type);
  const prescription = /\(rx\)/i.test(product.type);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {product.pricePaise !== null && (
        <TrackEvent
          event="view_item"
          value={product.pricePaise / 100}
          items={[{ item_id: product.slug, item_name: product.name, price: product.pricePaise / 100, quantity: 1 }]}
        />
      )}
      <Link href="/shop" className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
        All products
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-[4/5] self-start overflow-hidden rounded-card bg-paper-3 lg:sticky lg:top-6">
          <Image
            src={`/products/${product.slug}.webp`}
            alt={`${product.name} pack`}
            fill
            preload
            sizes="(min-width: 1024px) 50vw, 100vw"
            quality={90}
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-muted">{product.category}</p>
          <h1 className="text-3xl">{product.name}</h1>
          <p className="lead mt-2 text-ink-2">{product.tagline}</p>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
            <li>{product.type}</li>
            <li>{product.format}</li>
            <li>{product.pack}</li>
          </ul>
          <p className="mt-4 text-2xl">
            <Price paise={product.pricePaise} />
          </p>
          {product.pricePaise !== null && product.mrpPaise !== null && (
            <p className="text-sm text-muted">MRP {formatPaise(product.mrpPaise)} (inclusive of all taxes)</p>
          )}
          <div className="mt-4">
            <AddToCart
              slug={product.slug}
              name={product.name}
              pricePaise={product.pricePaise}
              variantId={product.variantId}
              className="w-full sm:w-56"
            />
          </div>
          {(product.pricePaise === null || !product.variantId) && (
            <p className="mt-3 rounded-control bg-paper-2 p-4 text-sm">Online ordering is not open yet.</p>
          )}
          {(medical || prescription) && (
            <p className="mt-3 rounded-control border border-notice-edge bg-notice p-4 text-sm font-semibold text-notice-ink">
              {prescription ? "This product may require a prescription." : "Use under medical supervision."}
            </p>
          )}
          {product.packClaims.length > 0 && (
            <Section title="On the pack">
              <List items={product.packClaims} />
            </Section>
          )}
          {product.benefits.length > 0 && (
            <Section title="Highlights">
              <List items={product.benefits} />
            </Section>
          )}
          {product.composition.length > 0 && (
            <Section title="Composition">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-muted">
                    <th scope="col" className="py-2 pr-3">Ingredient</th>
                    <th scope="col" className="py-2 pr-3">Amount</th>
                    <th scope="col" className="py-2">% RDA</th>
                  </tr>
                </thead>
                <tbody>
                  {product.composition.map((row) => (
                    <tr key={row.name} className="border-b border-rule">
                      <th scope="row" className="py-2 pr-3 font-normal">{row.name}</th>
                      <td className="py-2 pr-3 tabular-nums">{row.amount}</td>
                      <td className="py-2 tabular-nums">{row.rda || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-muted">{catalog.company.rdaBasis}</p>
            </Section>
          )}
          <Section title="Ingredients">
            <p className="text-ink-2">{product.ingredients}</p>
          </Section>
          <Section title="How to use">
            <p className="text-ink-2">{product.dosage}</p>
          </Section>
          {/* Without approved precaution text, the heading must not suggest there are none. */}
          <Section title={product.precautions ? "Precautions" : "Shelf life"}>
            {product.precautions && <p className="text-ink-2">{product.precautions}</p>}
            <p className="mt-2 text-sm text-muted">Shelf life: {catalog.company.shelfLife}</p>
          </Section>
        </div>
      </div>
    </main>
  );
}
