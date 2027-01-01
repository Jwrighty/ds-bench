import { Heading, Stat, Text } from "@jwrighty/cedar-react";
import { BILLING } from "../data";

export function BillingScreen() {
  return (
    <section aria-labelledby="billing-heading">
      <Heading id="billing-heading" level={2} size="md">
        Billing
      </Heading>
      <Text tone="muted" size="sm">
        Your workspace plan and upcoming invoice
      </Text>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginTop: 16,
        }}
      >
        <Stat label="Plan" value={BILLING.plan} />
        <Stat label="Monthly price" value={BILLING.monthlyPrice} />
        <Stat label="Next invoice" value={BILLING.nextInvoiceDate} />
      </div>
    </section>
  );
}
