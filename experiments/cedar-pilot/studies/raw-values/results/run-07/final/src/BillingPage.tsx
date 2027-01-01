import { Heading, Stat, Text } from "@jwrighty/cedar-react";
import { BILLING } from "./data";

export function BillingPage() {
  return (
    <section aria-labelledby="page-title" className="page">
      <div className="page-heading">
        <Heading id="page-title" level={2} size="lg">
          Billing
        </Heading>
        <Text tone="muted">Your plan and upcoming invoice.</Text>
      </div>

      <div className="billing-grid">
        <Stat label="Plan" value={BILLING.plan} />
        <Stat label="Monthly price" value={BILLING.monthlyPrice} />
        <Stat label="Next invoice" value={BILLING.nextInvoiceDate} />
      </div>
    </section>
  );
}
