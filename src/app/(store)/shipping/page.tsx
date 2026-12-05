import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Fill, LegalPage, Section } from "@/components/legal/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Shipping and Delivery Policy | DiviSiri Shop" };

export default function ShippingPage() {
  return (
    <LegalPage title="Shipping and Delivery Policy">
      <Section title="Where we deliver">
        <p>
          We deliver to <Fill value={business.shipsTo} />. Enter your postal code at checkout. If we cannot deliver
          there, checkout will tell you.
        </p>
      </Section>

      <Section title="How long it takes">
        <Bullets
          items={[
            <>
              We dispatch your order within <Fill value={business.processingDays} /> working days of payment.
            </>,
            <>
              Delivery usually takes <Fill value={business.deliveryDays} /> days after dispatch. This depends on your
              location and is an estimate, not a promise.
            </>,
            "Delays can happen during festivals, weather events or courier problems. We will keep you informed.",
          ]}
        />
      </Section>

      <Section title="Shipping charges">
        <p>
          <Fill value={business.shippingCharges} />. The exact charge is shown before you pay.
        </p>
      </Section>

      <Section title="Payment">
        <p>All orders are prepaid. We do not offer cash on delivery.</p>
      </Section>

      <Section title="Tracking and delivery partner">
        <p>
          We ship with <Fill value={business.courier} />. We send tracking details to your email and phone once the
          order is dispatched.
        </p>
      </Section>

      <Section title="When your parcel arrives">
        <Bullets
          items={[
            "Please check that the outer packaging is intact before you accept the parcel.",
            "If it is damaged or open, tell the delivery person and contact us the same day with photos.",
            "Make sure your address and phone number are correct. We are not responsible for delays or failed deliveries caused by wrong details.",
            "If delivery fails after repeated attempts, the parcel returns to us and we will contact you to reship or refund.",
          ]}
        />
      </Section>

      <Section title="Problems">
        <p>
          For damaged, wrong or missing items see our{" "}
          <Link href="/refunds" className="text-accent underline-offset-4 hover:underline">Refund and Return Policy</Link>, or
          contact us at <Fill value={business.supportEmail} />.
        </p>
      </Section>
    </LegalPage>
  );
}
