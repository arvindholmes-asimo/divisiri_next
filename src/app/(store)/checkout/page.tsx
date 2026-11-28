import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { PayButton } from "@/components/checkout/pay-button";
import { Totals } from "@/components/checkout/summary";
import { getCart, listShippingOptions, paymentIsConfigured } from "@/modules/checkout/cart";
import { toCartView } from "@/modules/checkout/cart-state";

export const metadata: Metadata = { title: "Checkout | DiviSiri Shop" };

type Props = { searchParams: Promise<{ step?: string }> };

export default async function CheckoutPage({ searchParams }: Props) {
  const [{ step }, cart] = await Promise.all([searchParams, getCart()]);
  if (!cart || cart.items.length === 0) redirect("/cart");

  const [options, payable] = await Promise.all([listShippingOptions(cart.id), paymentIsConfigured(cart.region_id)]);
  // Checkout opens only once a delivery charge and a payment gateway are both set up.
  const open = options.length > 0 && payable;
  const paying = step === "pay" && !!cart.email && !!cart.shipping_methods?.length;
  const saved: Record<string, string | null | undefined> = { ...cart.shipping_address, email: cart.email };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Checkout</h1>
      <p className="mt-2 text-sm text-slate-600">Guest checkout. Payment is online only; delivery within India.</p>
      <div className="mt-6">
        <Totals cart={toCartView(cart)} />
      </div>
      {!open ? (
        <p className="mt-6 rounded-xl bg-slate-100 p-4 text-sm">Online ordering is not open yet.</p>
      ) : paying ? (
        <section className="mt-8 space-y-4">
          <h2 className="font-display text-xl font-bold">Deliver to</h2>
          <p className="text-sm text-slate-700">
            {saved.first_name} {saved.last_name}, {saved.address_1}
            {saved.address_2 ? `, ${saved.address_2}` : ""}, {saved.city}, {saved.province} {saved.postal_code}
            <br />
            {saved.email} · {saved.phone}
          </p>
          <Link href="/checkout" className="text-brand block w-fit text-sm font-semibold">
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
