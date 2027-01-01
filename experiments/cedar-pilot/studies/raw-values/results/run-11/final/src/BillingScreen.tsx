import { Card, CardBody, Heading } from "@jwrighty/cedar-react";
import { billing, formatInvoiceDate, formatMonthlyPrice } from "./data";

export function BillingScreen() {
  return (
    <section className="screen" aria-labelledby="screen-title">
      <Heading id="screen-title" level={2} size="lg">
        Billing
      </Heading>
      <Card>
        <CardBody>
          <dl className="billing-details">
            <div className="billing-row">
              <dt>Plan</dt>
              <dd>{billing.plan}</dd>
            </div>
            <div className="billing-row">
              <dt>Monthly price</dt>
              <dd>{formatMonthlyPrice(billing.monthlyPriceGbp)}</dd>
            </div>
            <div className="billing-row">
              <dt>Next invoice</dt>
              <dd>{formatInvoiceDate(billing.nextInvoiceDate)}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>
    </section>
  );
}
