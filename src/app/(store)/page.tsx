import Image from "next/image";
import Link from "next/link";
import { primaryButton } from "@/components/checkout/styles";
import { ProductGrid } from "@/components/store/product-card";
import { listConcerns, listProducts } from "@/modules/catalog/queries";

// Same selections as the design. "Featured", because there are no sales yet.
const HERO = ["bonfortis-k2", "primmune-pro", "optimeal-pro"];
const FEATURED = [
  "bonfortis-k2", "primmune-pro", "herbosome", "optimeal-pro",
  "omegasea", "stressnil", "momvit", "herbagut",
];

export default async function HomePage() {
  const [products, concerns] = await Promise.all([listProducts(), listConcerns()]);
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const pick = (slugs: string[]) => slugs.flatMap((slug) => bySlug.get(slug) ?? []);
  const hero = pick(HERO);
  const featured = pick(FEATURED);

  return (
    <main>
      <section className="bg-paper-2">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-2">
          <div>
            <h1 className="text-display-s">
              Holistic Care.
              <br />
              Healthier Life.
            </h1>
            <p className="lead mt-5 text-ink-2">
              Nutrition from everyday wellness to clinical recovery.
            </p>
            <Link
              href="/shop"
              className={`${primaryButton} mt-8 inline-block`}
            >
              Shop all products
            </Link>
          </div>
          {hero.length > 0 && (
            <ul className="grid grid-cols-3 gap-3">
              {hero.map((product) => (
                <li key={product.slug} className="relative aspect-[2/3] overflow-hidden rounded-card outline-1 -outline-offset-1 outline-rule">
                  <Image
                    src={`/products/${product.slug}.webp`}
                    alt={`${product.name} pack`}
                    fill
                    loading="eager"
                    sizes="(min-width: 1024px) 16vw, 33vw"
                    quality={90}
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="concerns" className="mx-auto max-w-6xl px-4 pt-14">
        <h2>Shop by concern</h2>
        {/* On phones an odd last card takes the full row. */}
        <ul className="mt-6 grid grid-cols-2 gap-3 max-sm:[&>li:last-child:nth-child(odd)]:col-span-2 sm:grid-cols-3 lg:grid-cols-4">
          {concerns.map((concern) => (
            <li key={concern.slug}>
              <Link
                href={`/shop?concern=${concern.slug}`}
                className="flex h-full items-center gap-3 rounded-card border border-rule p-3 transition-colors duration-(--dur-short) ease-out hover:border-muted"
              >
                <span className="hidden shrink-0 -space-x-4 sm:flex" aria-hidden="true">
                  {concern.productSlugs.slice(0, 2).map((slug) => (
                    <Image
                      key={slug}
                      src={`/products/${slug}.webp`}
                      alt=""
                      width={44}
                      height={44}
                      className="size-11 rounded-md border-2 border-paper object-cover"
                    />
                  ))}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{concern.name}</span>
                  <span className="block text-xs text-muted">
                    {concern.productSlugs.length} {concern.productSlugs.length === 1 ? "product" : "products"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2>Featured products</h2>
          <Link href="/shop" className="font-semibold text-accent underline-offset-4 hover:underline">
            View all {products.length} products
          </Link>
        </div>
        {featured.length > 0 ? (
          <ProductGrid products={featured} />
        ) : (
          <p className="text-ink-2">Products are coming soon.</p>
        )}
      </section>
    </main>
  );
}
