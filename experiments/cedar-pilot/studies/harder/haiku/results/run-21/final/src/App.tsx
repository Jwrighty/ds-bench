import { Heading, Stack } from "@jwrighty/cedar-react";
import { BillingAddressForm } from "./billing/BillingAddressForm";

export default function App() {
  return (
    <main className="billing-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Billing address
          </Heading>
          <p className="billing-intro">
            We need this to send your invoices. Company name, city and country are required.
          </p>
        </Stack>
        <BillingAddressForm />
      </Stack>
    </main>
  );
}
