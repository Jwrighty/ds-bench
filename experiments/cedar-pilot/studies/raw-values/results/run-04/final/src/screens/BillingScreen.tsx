import { Card, CardBody, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { billing } from "../workspace";

export function BillingScreen() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={2} size="lg">
          Billing
        </Heading>
        <Text tone="muted">Your plan and when the next invoice is due.</Text>
      </Stack>
      <Card>
        <CardBody>
          <dl className="billing-summary">
            <div>
              <dt>Plan</dt>
              <dd>{billing.plan}</dd>
            </div>
            <div>
              <dt>Monthly price</dt>
              <dd>{billing.monthlyPrice}</dd>
            </div>
            <div>
              <dt>Next invoice</dt>
              <dd>{billing.nextInvoiceDate}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>
    </Stack>
  );
}
