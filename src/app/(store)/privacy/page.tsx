import type { Metadata } from "next";
import { Bullets, Fill, LegalPage, Section } from "@/components/legal/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Privacy Policy | DiviSiri Shop" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <Section title="Who we are">
        <p>
          This shop is run by {business.legalName} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), registered at{" "}
          <Fill value={business.registeredAddress} />. We decide why and how your personal data is used when you
          shop with us.
        </p>
      </Section>

      <Section title="What we collect">
        <p>We collect only what we need to take and deliver your order:</p>
        <Bullets
          items={[
            "Your name, email address and phone number.",
            "Your delivery address: city, state and postal code, and the address lines you enter.",
            "What you ordered, the amount, and the payment status.",
          ]}
        />
        <p>
          We do not see or store your card, UPI or bank details. Payments are taken by Razorpay on its own secure
          page, and we receive only the result of the payment.
        </p>
        <p>You do not need an account. Checkout is as a guest.</p>
      </Section>

      <Section title="How we use it">
        <Bullets
          items={[
            "To process your order, take payment, and deliver it.",
            "To send you order confirmations and delivery updates, and to answer your messages.",
            "To handle returns, refunds and complaints.",
            "To keep the records that tax and consumer laws require, and to prevent fraud.",
          ]}
        />
        <p>We do not sell your data and we do not use it for advertising.</p>
      </Section>

      <Section title="Who we share it with">
        <p>Only the people who need it to complete your order:</p>
        <Bullets
          items={[
            "Razorpay, to take your payment.",
            <>
              Our delivery partner (<Fill value={business.courier} />), who receives your name, phone number and
              address.
            </>,
            "The company that hosts this shop, which stores the data on our behalf.",
            "Government or law-enforcement bodies, when the law requires it.",
          ]}
        />
      </Section>

      <Section title="Cookies">
        <p>
          The shop uses a cookie to remember your cart and your most recent order while you browse. It is needed for
          the shop to work. We do not use advertising, analytics or tracking cookies.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep order records for as long as needed to deliver your order, handle returns, and meet tax and
          accounting rules. After that we delete the data or make it anonymous.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          Under India&rsquo;s Digital Personal Data Protection Act, 2023 you may ask us to show you the data we hold
          about you, correct it, erase it where the law allows, and withdraw your consent. You may also complain to
          us about how your data is handled. Write to our grievance officer below.
        </p>
      </Section>

      <Section title="Security">
        <p>
          The shop is served over HTTPS, and access to our systems is restricted. No system is perfectly secure, but
          we take reasonable steps to protect your data and will tell you and the authorities about a breach as the
          law requires.
        </p>
      </Section>

      <Section title="Children">
        <p>The shop is for adults. We do not knowingly collect data from anyone under 18.</p>
      </Section>

      <Section title="Changes">
        <p>We will post any change to this policy on this page and update the date at the top.</p>
      </Section>

      <Section title="Contact and grievances">
        <p>
          Grievance officer: <Fill value={business.grievanceName} />
          <br />
          Email: <Fill value={business.grievanceEmail} />
          <br />
          Phone: <Fill value={business.grievancePhone} />
        </p>
      </Section>
    </LegalPage>
  );
}
