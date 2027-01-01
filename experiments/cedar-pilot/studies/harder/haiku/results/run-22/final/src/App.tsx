import { useState } from "react";
import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { BillingAddressForm, type BillingAddress } from "./BillingAddressForm";

export default function App() {
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  return (
    <main style={{ maxWidth: "32rem", margin: "0 auto", padding: "var(--base-space-6)" }}>
      <Stack gap="lg">
        <BillingAddressForm onSave={setSaved} />

        {saved && (
          <section aria-labelledby="saved-address-title">
            <Stack gap="sm">
              <Heading id="saved-address-title" level={3} size="xs" tone="muted">
                Saved billing address
              </Heading>
              <Text as="p">{saved.companyName}</Text>
              <Text as="p">{saved.city}</Text>
              <Text as="p">{saved.country}</Text>
            </Stack>
          </section>
        )}
      </Stack>
    </main>
  );
}
