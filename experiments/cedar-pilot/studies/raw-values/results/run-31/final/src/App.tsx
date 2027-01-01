import "./billing.css";
import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { BillingAddressForm } from "./BillingAddressForm";

export default function App() {
  return (
    <main className="billing-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Billing address
          </Heading>
          <Text tone="muted">We use this address on your invoices.</Text>
        </Stack>
        <BillingAddressForm />
      </Stack>
    </main>
  );
}
