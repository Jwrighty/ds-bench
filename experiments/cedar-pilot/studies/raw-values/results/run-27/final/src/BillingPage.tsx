import { Card, CardBody, CardHeader, Stack, Text } from "@jwrighty/cedar-react";
import { billing } from "./data";

export function BillingPage() {
  return (
    <section aria-labelledby="billing-heading">
      <h2 id="billing-heading" style={{ fontSize: "1.5rem", margin: "0 0 1rem" }}>
        Billing
      </h2>
      <Card>
        <CardHeader>
          <Text weight="semibold">Current plan</Text>
        </CardHeader>
        <CardBody>
          <Stack gap="sm">
            <div>
              <Text tone="muted">Plan</Text>
              <div>
                <Text weight="medium">{billing.plan}</Text>
              </div>
            </div>
            <div>
              <Text tone="muted">Monthly price</Text>
              <div>
                <Text weight="medium">{billing.monthlyPrice} per month</Text>
              </div>
            </div>
            <div>
              <Text tone="muted">Next invoice</Text>
              <div>
                <Text weight="medium">{billing.nextInvoiceDate}</Text>
              </div>
            </div>
          </Stack>
        </CardBody>
      </Card>
    </section>
  );
}
