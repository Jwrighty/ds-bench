import { Card, CardBody, Heading, Text } from "@jwrighty/cedar-react";

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};

export function BillingPage() {
  return (
    <section aria-labelledby="billing-heading" className="page">
      <Heading id="billing-heading" level={2} size="md">
        Billing
      </Heading>
      <Card>
        <CardBody>
          <dl className="billing-facts">
            <dt>
              <Text size="sm" tone="muted">Plan</Text>
            </dt>
            <dd>
              <Text weight="medium">{billing.plan}</Text>
            </dd>

            <dt>
              <Text size="sm" tone="muted">Monthly price</Text>
            </dt>
            <dd>
              <Text weight="medium">{billing.monthlyPrice} per month</Text>
            </dd>

            <dt>
              <Text size="sm" tone="muted">Next invoice</Text>
            </dt>
            <dd>
              <Text weight="medium">{billing.nextInvoiceDate}</Text>
            </dd>
          </dl>
        </CardBody>
      </Card>
    </section>
  );
}
