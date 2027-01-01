import { Card, CardBody, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { billing, formatDate, formatPrice } from "./data";

export function BillingPage() {
  return (
    <Stack gap="md">
      <Stack gap="sm">
        <Heading level={2} size="lg">
          Billing
        </Heading>
        <Text tone="muted">Your plan and next invoice.</Text>
      </Stack>
      <Card padding="md">
        <Stack gap="md">
          <Stack gap="sm">
            <Text as="span" size="sm" tone="muted">
              Plan
            </Text>
            <Text as="strong" size="lg" weight="semibold">
              {billing.plan}
            </Text>
          </Stack>
          <Stack gap="sm">
            <Text as="span" size="sm" tone="muted">
              Monthly price
            </Text>
            <Text as="strong" size="lg" weight="semibold">
              {formatPrice(billing.monthlyPriceGbp)}
            </Text>
          </Stack>
          <Stack gap="sm">
            <Text as="span" size="sm" tone="muted">
              Next invoice
            </Text>
            <Text as="strong" size="lg" weight="semibold">
              {formatDate(billing.nextInvoiceDate)}
            </Text>
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}
