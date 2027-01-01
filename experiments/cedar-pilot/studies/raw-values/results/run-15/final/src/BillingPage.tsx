import { Card, CardBody, Text } from "@jwrighty/cedar-react";
import { billing } from "./data";

export function BillingPage() {
  return (
    <Card>
      <CardBody>
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "max-content 1fr",
            gap: "16px 32px",
            margin: 0,
          }}
        >
          <dt>
            <Text as="span" size="sm" tone="muted">
              Plan
            </Text>
          </dt>
          <dd style={{ margin: 0 }}>
            <Text as="span" weight="semibold">
              {billing.plan}
            </Text>
          </dd>

          <dt>
            <Text as="span" size="sm" tone="muted">
              Monthly price
            </Text>
          </dt>
          <dd style={{ margin: 0 }}>
            <Text as="span" weight="semibold">
              {billing.monthlyPrice} per month
            </Text>
          </dd>

          <dt>
            <Text as="span" size="sm" tone="muted">
              Next invoice
            </Text>
          </dt>
          <dd style={{ margin: 0 }}>
            <Text as="span" weight="semibold">
              {billing.nextInvoiceDate}
            </Text>
          </dd>
        </dl>
      </CardBody>
    </Card>
  );
}
