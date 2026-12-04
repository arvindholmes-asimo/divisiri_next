import Image from "next/image";
import Link from "next/link";
import { AddToCart } from "@/components/cart/add-to-cart";
import { formatPaise } from "@/lib/money";

type CardProduct = {
  slug: string;
  name: string;
  tagline: string;
  format: string;
  pricePaise: number | null;
  variantId: string | null;
};

export function Price({ paise }: { paise: number | null }) {
  return paise === null ? (
    <span className="text-sm text-muted">Price to be announced</span>
  ) : (
    <span className="font-semibold tabular-nums">{formatPaise(paise)}</span>
  );
}

export function ProductCard({ product }: { product: CardProduct }) {
  return (
    // The button sits beside the link, not inside it: a link can't hold another control.
    <div className="flex h-full flex-col overflow-hidden rounded-card border border-rule transition-colors duration-(--dur-short) ease-out hover:border-muted">
      <Link
        href={`/products/${product.slug}`}
        className="block flex-1 rounded-t-card focus-visible:-outline-offset-2"
      >
        <div className="relative aspect-square bg-paper-3">
          <Image
            src={`/products/${product.slug}.webp`}
            alt={`${product.name} pack`}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-1 p-4 pb-3">
          <h3>{product.name}</h3>
          <p className="text-sm text-ink-2">{product.tagline}</p>
          {/* Below the photo, where it can't cover the pack. */}
          <p className="text-xs font-semibold text-ink-2">{product.format}</p>
          <p className="pt-2">
            <Price paise={product.pricePaise} />
          </p>
        </div>
      </Link>
      <div className="px-3 pb-4 sm:px-4">
        <AddToCart
          slug={product.slug}
          name={product.name}
          pricePaise={product.pricePaise}
          variantId={product.variantId}
          compact
        />
      </div>
    </div>
  );
}

export function ProductGrid({ products }: { products: CardProduct[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
