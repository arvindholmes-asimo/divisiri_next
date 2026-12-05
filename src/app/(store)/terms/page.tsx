import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Fill, LegalPage, Section } from "@/components/legal/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Terms and Conditions | DiviSiri Shop" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions">
      <Section title="About these terms">
        <p>
          This shop is run by {business.legalName} (<Fill value={business.entityType} />), registered at{" "}
          <Fill value={business.registeredAddress} />, GSTIN <Fill value={business.gstin} />. By browsing or buying
          here you accept these terms. If you do not accept them, please do not use the shop.
        </p>
      </Section>

      <Section title="Who may buy">
        <p>You must be at least 18 years old and able to make a binding contract under Indian law.</p>
      </Section>

      <Section title="Our products">
        <Bullets
          items={[
            "Our products are food supplements. They are not medicines and are not meant to diagnose, treat, cure or prevent any disease.",
            "Products labelled as foods for special medical purposes must be used only under medical advice.",
            <>
              Read the <Link href="/disclaimer" className="text-accent underline-offset-4 hover:underline">health disclaimer</Link>{" "}
              before you buy.
            </>,
            "Pictures are for illustration. The label on the pack is the final word on ingredients, quantity and directions.",
            `Products are made by ${business.manufacturer} for ${business.legalName}.`,
          ]}
        />
      </Section>

      <Section title="Prices and payment">
        <Bullets
          items={[
            "All prices are in Indian rupees and include applicable taxes unless the page says otherwise.",
            "All orders are prepaid. We do not offer cash on delivery.",
            "Payment is taken by Razorpay. Your order is placed only when the payment succeeds.",
            "If we make a pricing or stock error, we may cancel the order and refund you in full.",
          ]}
        />
      </Section>

      <Section title="Orders, delivery and returns">
        <p>
          Delivery is covered by our <Link href="/shipping" className="text-accent underline-offset-4 hover:underline">Shipping Policy</Link>,
          and cancellations, returns and refunds by our{" "}
          <Link href="/refunds" className="text-accent underline-offset-4 hover:underline">Refund and Return Policy</Link>.
          Both are part of these terms.
        </p>
      </Section>

      <Section title="Using the shop">
        <p>You agree not to misuse the shop. In particular, you will not:</p>
        <Bullets
          items={[
            "give false details, or use someone else’s payment method without permission;",
            "try to break, overload or gain unauthorised access to the shop or its systems;",
            "copy or reuse our text, images or logo for commercial purposes without our written consent.",
          ]}
        />
      </Section>

      <Section title="Our content">
        <p>
          The text, images, logo and design of this shop belong to us or our licensors and are protected by law.
          You may view them for your own personal use.
        </p>
      </Section>

      <Section title="Limits on our liability">
        <p>
          We take care that the information here is accurate, but we cannot promise it is free of errors. To the
          extent the law allows, our liability for any order is limited to the amount you paid for it. Nothing in
          these terms limits any right you have under consumer protection law.
        </p>
      </Section>

      <Section title="Governing law">
        <p>
          These terms are governed by the laws of India. The courts of <Fill value={business.courtsCity} /> have
          jurisdiction over disputes, subject to any right you have to approach a consumer forum where you live.
        </p>
      </Section>

      <Section title="Complaints">
        <p>
          Contact our grievance officer using the details on the{" "}
          <Link href="/contact" className="text-accent underline-offset-4 hover:underline">Contact page</Link>.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          We may update these terms. The version on this page when you place an order is the one that applies to it.
        </p>
      </Section>
    </LegalPage>
  );
}
