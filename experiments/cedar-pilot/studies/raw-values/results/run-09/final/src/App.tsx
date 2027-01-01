import { useState } from "react";
import { Button, Card, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { BillingAddressForm } from "./BillingAddressForm";
import type { BillingAddress } from "./billingAddress";

const pageStyle = {
  maxWidth: "32rem",
  margin: "0 auto",
  padding: "var(--base-space-8) var(--base-space-4)",
} as const;

export default function App() {
  const [savedAddress, setSavedAddress] = useState<BillingAddress | null>(null);
  const [isEditing, setIsEditing] = useState(true);

  function handleSave(address: BillingAddress) {
    setSavedAddress(address);
    setIsEditing(false);
  }

  return (
    <main style={pageStyle}>
      <Stack gap="lg">
        <Heading level={1} size="lg">
          Billing address
        </Heading>

        {isEditing || savedAddress === null ? (
          <BillingAddressForm
            initialValue={savedAddress ?? undefined}
            onSave={handleSave}
          />
        ) : (
          <Stack gap="lg">
            <Text tone="accent" weight="medium">
              Billing address saved.
            </Text>
            <Card padding="lg">
              <Stack gap="sm">
                <Text weight="semibold">{savedAddress.companyName}</Text>
                <Text>{savedAddress.city}</Text>
                <Text>{savedAddress.country}</Text>
              </Stack>
            </Card>
            <div>
              <Button variant="secondary" onPress={() => setIsEditing(true)}>
                Edit address
              </Button>
            </div>
          </Stack>
        )}
      </Stack>
    </main>
  );
}
