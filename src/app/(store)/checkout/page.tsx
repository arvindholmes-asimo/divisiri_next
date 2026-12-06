import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TrackEvent } from "@/components/analytics/track-event";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { PayButton } from "@/components/checkout/pay-button";
import { Totals } from "@/components/checkout/summary";
import { getCustomer } from "@/modules/account/session";
import { getCart, listShippingOptions, paymentIsConfigured } from "@/modules/checkout/cart";
import { toCartView } from "@/modules/checkout/cart-state";

export const metadata: Metadata = { title: "Checkout | DiviSiri Shop" };

type Props = { searchParams: Promise<{ step?: string }> };

export default async function CheckoutPage({ searchParams }: Props) {
  const [{ step }, cart, customer] = await Promise.all([searchParams, getCart(), getCustomer().catch(() => null)]);
  if (!cart || cart.items.length === 0) redirect("/cart");

  const [options, payable] = await Promise.all([listShippingOptions(cart.id), paymentIsConfigured(cart.region_id)]);
  // Checkout opens only once a delivery charge and a payment gateway are both set up.
  const open = options.length > 0 && payable;
  const paying = step === "pay" && !!cart.email && !!cart.shipping_methods?.length;
  const saved: Record<string, string | null | undefined> = {
    ...cart.shipping_address,
    first_name: cart.shipping_address?.first_name || customer?.first_name,
    last_name: cart.shipping_address?.last_name || customer?.last_name,
    email: cart.email ?? customer?.email,
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {open && !paying && (
        <TrackEvent
          event="begin_checkout"
          value={toCartView(cart).itemTotal}
          items={toCartView(cart).lines.map((line) => ({
            item_id: line.slug, item_name: line.name, price: line.unitPrice, quantity: line.quantity,
          }))}
        />
      )}
      <h1 className="text-3xl">Checkout</h1>
      <p className="mt-2 text-sm text-ink-2">Guest checkout. Payment is online only; delivery within India.</p>
      <div className="mt-6">
        <Totals cart={toCartView(cart)} />
      </div>
      {!open ? (
        <p className="mt-6 rounded-control bg-paper-2 p-4 text-sm">Online ordering is not open yet.</p>
      ) : paying ? (
        <section className="mt-8 space-y-4">
          <h2 className="text-title">Deliver to</h2>
          <p className="text-sm text-ink-2">
            {saved.first_name} {saved.last_name}, {saved.address_1}
            {saved.address_2 ? `, ${saved.address_2}` : ""}, {saved.city}, {saved.province} {saved.postal_code}
            <br />
            {saved.email}
            <br />
            {saved.phone}
          </p>
          <Link href="/checkout" className="block w-fit text-sm font-semibold text-accent underline-offset-4 hover:underline">
            Change details
          </Link>
          <PayButton />
        </section>
      ) : (
        <CheckoutForm saved={saved} />
      )}
    </main>
  );
}
