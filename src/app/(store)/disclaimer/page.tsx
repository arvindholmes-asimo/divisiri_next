import type { Metadata } from "next";
import { Bullets, LegalPage, Section } from "@/components/legal/legal-page";
import catalog from "../../../../catalog/catalog.json";

export const metadata: Metadata = { title: "Health Disclaimer | DiviSiri Shop" };

export default function DisclaimerPage() {
  return (
    <LegalPage title="Health Disclaimer">
      <Section title="Food supplements, not medicines">
        <p>{catalog.company.disclaimer}</p>
      </Section>

      <Section title="Talk to a doctor first">
        <Bullets
          items={[
            "See a doctor or qualified dietitian before you start a supplement if you are pregnant or breastfeeding, have a medical condition, take any medicine, or are about to have surgery.",
            "Products for special medical purposes must be used only under medical advice.",
            "Do not give supplements to children unless a doctor advises it.",
            "Stop using a product and see a doctor if you have a bad reaction.",
          ]}
        />
      </Section>

      <Section title="Use as directed">
        <p>
          Follow the directions on the pack. Do not take more than the recommended amount, and keep products out of
          the reach of children. Store them as the label says.
        </p>
      </Section>

      <Section title="What to expect">
        <p>
          Supplements support a healthy diet and lifestyle. They are not a replacement for either. Results differ
          from person to person, and nothing on this shop is medical advice.
        </p>
      </Section>
    </LegalPage>
  );
}
