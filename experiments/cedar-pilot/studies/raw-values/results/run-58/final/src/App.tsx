import { useState } from "react";
import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import BillingAddressForm from "./BillingAddressForm";
import type { BillingAddress } from "./billingAddress";

export default function App() {
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  return (
    <main style={{ maxWidth: "32rem", margin: "0 auto", padding: "2rem 1rem" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Billing address
          </Heading>
          <Text tone="muted">
            We need this address before we can send invoices.
          </Text>
        </Stack>

        <BillingAddressForm onSave={setSaved} />

        {saved && (
          <section aria-labelledby="saved-address-heading" role="status">
            <Stack gap="sm">
              <Heading level={2} size="sm" id="saved-address-heading">
                Saved billing address
              </Heading>
              <dl style={{ margin: 0 }}>
                <Text as="div" weight="semibold">
                  <dt style={{ display: "inline" }}>Company: </dt>
                  <dd style={{ display: "inline", margin: 0 }}>
                    {saved.companyName}
                  </dd>
                </Text>
                <Text as="div">
                  <dt style={{ display: "inline" }}>City: </dt>
                  <dd style={{ display: "inline", margin: 0 }}>{saved.city}</dd>
                </Text>
                <Text as="div">
                  <dt style={{ display: "inline" }}>Country: </dt>
                  <dd style={{ display: "inline", margin: 0 }}>
                    {saved.country}
                  </dd>
                </Text>
              </dl>
            </Stack>
          </section>
        )}
      </Stack>
    </main>
  );
}
