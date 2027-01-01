import {
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";
import { billing } from "../data";

export function BillingPage() {
  return (
    <Stack gap="lg">
      <Heading level={2} size="lg">
        Billing
      </Heading>
      <Card>
        <CardHeader>
          <Heading level={3} size="sm">
            Current plan
          </Heading>
        </CardHeader>
        <CardBody>
          <dl className="billing-list">
            <dt>
              <Text tone="muted">Plan</Text>
            </dt>
            <dd>
              <Text>{billing.plan}</Text>
            </dd>
            <dt>
              <Text tone="muted">Monthly price</Text>
            </dt>
            <dd>
              <Text>{billing.monthlyPrice}</Text>
            </dd>
            <dt>
              <Text tone="muted">Next invoice</Text>
            </dt>
            <dd>
              <Text>{billing.nextInvoiceDate}</Text>
            </dd>
          </dl>
        </CardBody>
      </Card>
    </Stack>
  );
}
