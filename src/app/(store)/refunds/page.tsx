import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Fill, LegalPage, Section } from "@/components/legal/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Refund and Return Policy | DiviSiri Shop" };

export default function RefundsPage() {
  return (
    <LegalPage title="Refund and Return Policy">
      <Section title="Cancelling an order">
        <p>
          You may cancel an order <Fill value={business.cancelBeforeDispatch} />. Email{" "}
          <Fill value={business.supportEmail} /> with your order number. If the order was already paid, we refund the
          full amount.
        </p>
      </Section>

      <Section title="When you can return a product">
        <p>
          Tell us within <Fill value={business.returnWindowDays} /> days of delivery if your product is:
        </p>
        <Bullets
          items={[
            "damaged or leaking when it arrived;",
            "different from what you ordered;",
            "expired, or too close to its expiry date to be used;",
            "faulty or tampered with.",
          ]}
        />
        <p>
          Products that are opened or used <Fill value={business.openedProductsReturnable} /> be returned, unless one
          of the problems above applies. We cannot take back supplements that were opened for reasons of hygiene and
          safety, unless they are faulty.
        </p>
      </Section>

      <Section title="How to ask for a return">
        <Bullets
          items={[
            <>
              Email <Fill value={business.supportEmail} /> or call <Fill value={business.supportPhone} /> (
              <Fill value={business.supportHours} />).
            </>,
            "Give your order number and describe the problem.",
            "For damaged, wrong or faulty items, attach clear photos of the product, the label and the outer packaging.",
            "We will reply with the next step, and arrange a pickup or tell you where to send the product.",
          ]}
        />
        <p>
          Return shipping for faulty, damaged or wrong products is paid by <Fill value={business.returnShippingPaidBy} />.
        </p>
      </Section>

      <Section title="Refunds">
        <Bullets
          items={[
            <>
              Once we receive and check the returned product, we refund you within{" "}
              <Fill value={business.refundDays} /> working days.
            </>,
            "The money goes back to the payment method you used. We cannot refund to a different account.",
            "Your bank may need extra days to show the refund.",
            "If we cancel an order, for example because an item is out of stock, you get a full refund.",
          ]}
        />
      </Section>

      <Section title="Not covered">
        <p>
          A product that worked as described but did not give the result you hoped for cannot be returned for that
          reason alone. Our supplements are not medicines, and results vary from person to person.
        </p>
      </Section>

      <Section title="Questions or complaints">
        <p>
          Use the details on our <Link href="/contact" className="text-accent underline-offset-4 hover:underline">Contact page</Link>.
          Your rights under consumer protection law are not affected by this policy.
        </p>
      </Section>
    </LegalPage>
  );
}
