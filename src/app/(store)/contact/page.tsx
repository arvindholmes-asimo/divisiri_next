import type { Metadata } from "next";
import { Fill, LegalPage, Section } from "@/components/legal/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Contact and Grievances | DiviSiri Shop" };

export default function ContactPage() {
  return (
    <LegalPage title="Contact and Grievances">
      <Section title="Seller details">
        <p>
          {business.legalName} (<Fill value={business.entityType} />)
          <br />
          Registered address: <Fill value={business.registeredAddress} />
          <br />
          GSTIN: <Fill value={business.gstin} />
          <br />
          FSSAI licence number: <Fill value={business.fssaiNumber} /> (<Fill value={business.fssaiType} />)
          <br />
          Manufactured by {business.manufacturer}
        </p>
      </Section>

      <Section title="Customer support">
        <p>
          Email: <Fill value={business.supportEmail} />
          <br />
          Phone: <Fill value={business.supportPhone} />
          <br />
          Hours: <Fill value={business.supportHours} />
        </p>
        <p>Please give your order number so that we can help you faster.</p>
      </Section>

      <Section title="Grievance officer">
        <p>
          If you are not satisfied with our reply, or have a complaint about the shop, an order or your data, write to
          our grievance officer:
        </p>
        <p>
          Name: <Fill value={business.grievanceName} />
          <br />
          Email: <Fill value={business.grievanceEmail} />
          <br />
          Phone: <Fill value={business.grievancePhone} />
        </p>
        <p>
          We acknowledge a complaint within 48 hours and aim to resolve it within one month of receiving it.
        </p>
      </Section>
    </LegalPage>
  );
}
