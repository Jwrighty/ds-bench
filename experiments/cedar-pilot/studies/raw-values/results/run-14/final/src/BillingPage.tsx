import { Card, CardBody, Heading, Stat } from "@jwrighty/cedar-react";
import { billing } from "./data";

export function BillingPage() {
  return (
    <section aria-labelledby="billing-heading" className="page">
      <Heading id="billing-heading" level={2} size="lg">
        Billing
      </Heading>
      <Card>
        <CardBody>
          <div className="billing-summary">
            <Stat label="Plan" value={billing.plan} />
            <Stat label="Monthly price" value={billing.monthlyPrice} />
            <Stat label="Next invoice" value={billing.nextInvoiceDate} />
          </div>
        </CardBody>
      </Card>
    </section>
  );
}
