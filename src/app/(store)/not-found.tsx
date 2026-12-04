import Link from "next/link";
import { primaryButton } from "@/components/checkout/styles";
import { listConcerns } from "@/modules/catalog/queries";

export default async function NotFound() {
  const concerns = await listConcerns();

  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-3xl">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-ink-2">
        The link may be old or mistyped, or the product may not be available.
      </p>
      <Link
        href="/shop"
        className={`${primaryButton} mt-6 inline-block`}
      >
        Shop all products
      </Link>
      {concerns.length > 0 && (
        <nav aria-labelledby="not-found-concerns" className="mt-12">
          <h2 id="not-found-concerns" className="mb-4 text-title">
            Or browse by concern
          </h2>
          <ul className="flex flex-wrap gap-2">
            {concerns.map((concern) => (
              <li key={concern.slug}>
                <Link
                  href={`/shop?concern=${concern.slug}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-rule px-4 py-2 text-sm font-semibold transition-colors duration-(--dur-short) ease-out hover:border-muted"
                >
                  {concern.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}
