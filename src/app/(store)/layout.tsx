import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { AccountLink } from "@/components/account/account-link";
import { CartLink } from "@/components/cart/cart-link";
import { CartProvider } from "@/components/cart/cart-provider";
import { business } from "@/lib/business";
import { getEnv } from "@/lib/env";
import { getCart } from "@/modules/checkout/cart";
import { toCartView } from "@/modules/checkout/cart-state";
import catalog from "../../../catalog/catalog.json";

// The catalogue is read per request, so builds need no database.
export const dynamic = "force-dynamic";

const links = [
  { href: "/shop", label: "Shop all" },
  { href: "/#concerns", label: "Shop by concern" },
  { href: "/shop?concern=medical-nutrition", label: "Medical Nutrition" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/shipping", label: "Shipping" },
  { href: "/refunds", label: "Refunds and Returns" },
  { href: "/disclaimer", label: "Health Disclaimer" },
  { href: "/contact", label: "Contact" },
];

// A cart that can't be read must not take down every page. The cart page still reports it.
const readCart = () =>
  getCart().catch((reason: unknown) => {
    // Next.js uses thrown values for its own control flow; those must pass through.
    unstable_rethrow(reason);
    console.error("The cart could not be read", reason);
    return null;
  });

export default async function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { name, disclaimer, manufacturer } = catalog.company;
  const cart = toCartView(await readCart());
  return (
    <CartProvider cart={cart}>
      <div className="flex min-h-screen flex-col">
        {getEnv().APP_ENV !== "production" && (
          <p className="bg-notice px-4 py-2 text-center text-sm text-notice-ink">
            Preview with draft products. Claims, labels and prices are not yet approved.
          </p>
        )}
        <header className="border-b border-rule">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:gap-x-8">
            <Link href="/">
              {/* Grows with the screen. Not under 150px, where the tagline gets hard to read.
                  width and height are the largest size shown, so it stays sharp there. */}
              <Image
                src="/logo.png"
                alt="DiviSiri home"
                width={216}
                height={64}
                preload
                className="h-auto w-[clamp(150px,42vw,180px)] xl:w-[216px]"
              />
            </Link>
            {/* Until there is room for one line, the menu takes its own row under the logo and the cart. */}
            <nav
              aria-label="Main"
              className="order-last flex w-full flex-wrap gap-x-3 text-[13px] font-semibold sm:gap-x-6 sm:text-sm md:order-none md:w-auto"
            >
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="py-2 transition-colors duration-(--dur-short) ease-out hover:text-accent">
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <AccountLink />
              <CartLink />
            </div>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        {/* Light, so the logo shows in its own colours. */}
        <footer className="mt-16 border-t border-rule bg-paper-2 text-ink-2">
          <div className="mx-auto max-w-6xl space-y-5 px-4 py-10 text-sm">
            <Image src="/logo.png" alt="DiviSiri" width={180} height={54} className="h-auto w-[150px]" />
            <div className="space-y-2">
              <p className="font-semibold text-ink">{name}</p>
              <p>Manufactured by {manufacturer}</p>
              <p className="max-w-3xl">{disclaimer}</p>
              <p>
                FSSAI Licence No. {business.fssaiNumber} · GSTIN {business.gstin}
              </p>
            </div>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              {legalLinks.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors duration-(--dur-short) ease-out hover:text-accent">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
}
