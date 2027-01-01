import { Heading, Stat, Text } from "@jwrighty/cedar-react";
import { billing } from "../data";

export default function BillingPage() {
  return (
    <section aria-labelledby="billing-heading">
      <Heading id="billing-heading" level={2} size="lg">
        Billing
      </Heading>
      <Text tone="muted">Your plan and upcoming invoice.</Text>
      <div className="billing-stats">
        <Stat label="Plan" value={billing.plan} />
        <Stat label="Monthly price" value={billing.monthlyPrice} />
        <Stat label="Next invoice" value={billing.nextInvoiceDate} />
      </div>
    </section>
  );
}
