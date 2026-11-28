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
    <span className="text-sm text-slate-500">Price to be announced</span>
  ) : (
    <span className="font-bold">{formatPaise(paise)}</span>
  );
}

export function ProductCard({ product }: { product: CardProduct }) {
  return (
    // The button sits beside the link, not inside it: a link can't hold another control.
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        className="group focus-visible:outline-brand block flex-1 rounded-t-2xl focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <div className="relative aspect-square bg-slate-100">
          <Image
            src={`/products/${product.slug}.webp`}
            alt={`${product.name} pack`}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        </div>
        <div className="space-y-1 p-4 pb-3">
          <h3 className="font-display font-semibold">{product.name}</h3>
          <p className="text-sm text-slate-600">{product.tagline}</p>
          {/* Below the photo, where it can't cover the pack. */}
          <p className="text-xs font-semibold text-slate-600">{product.format}</p>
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
