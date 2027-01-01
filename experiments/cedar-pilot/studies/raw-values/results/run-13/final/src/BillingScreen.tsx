import { Card, CardBody, CardHeader, Heading, Text } from "@jwrighty/cedar-react";
import { billing } from "./data";

export function BillingScreen() {
  return (
    <section aria-labelledby="billing-heading" className="screen">
      <Heading id="billing-heading" level={2} size="lg">
        Billing
      </Heading>
      <Card>
        <CardHeader>
          <Heading level={3} size="sm">
            Current plan
          </Heading>
        </CardHeader>
        <CardBody>
          <dl className="billing-details">
            <div>
              <dt>
                <Text size="sm" tone="muted">
                  Plan
                </Text>
              </dt>
              <dd>
                <Text>{billing.plan}</Text>
              </dd>
            </div>
            <div>
              <dt>
                <Text size="sm" tone="muted">
                  Monthly price
                </Text>
              </dt>
              <dd>
                <Text>{billing.monthlyPrice} per month</Text>
              </dd>
            </div>
            <div>
              <dt>
                <Text size="sm" tone="muted">
                  Next invoice
                </Text>
              </dt>
              <dd>
                <Text>{billing.nextInvoiceDate}</Text>
              </dd>
            </div>
          </dl>
        </CardBody>
      </Card>
    </section>
  );
}
