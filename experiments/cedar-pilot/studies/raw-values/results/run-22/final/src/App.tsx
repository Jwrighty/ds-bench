import { Button, Card, Heading, Inline, Stack, Stat, Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";
import { billing, members, WORKSPACE_NAME } from "./data";
import { type Route, useRoute } from "./routing";

const SECTIONS: { route: Route; label: string }[] = [
  { route: "members", label: "Members" },
  { route: "billing", label: "Billing" },
];

function MembersPage() {
  return (
    <Stack gap="md">
      <Heading level={2} size="md">Members</Heading>
      <Table>
        <thead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell>Role</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {members.map((m) => (
            <TableRow key={m.id}>
              <TableCell>{m.name}</TableCell>
              <TableCell>{m.email}</TableCell>
              <TableCell>{m.role}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}

function BillingPage() {
  return (
    <Stack gap="md">
      <Heading level={2} size="md">Billing</Heading>
      <Inline gap="md">
        <Stat label="Plan" value={billing.plan} />
        <Stat label="Monthly price" value={billing.monthlyPrice} />
        <Stat label="Next invoice" value={billing.nextInvoiceDate} />
      </Inline>
    </Stack>
  );
}

export default function App() {
  const [route, navigate] = useRoute();

  return (
    <Card>
      <Stack gap="lg">
        <Stack gap="sm">
          <Text size="sm" tone="muted">Workspace</Text>
          <Heading level={1} size="xl">{WORKSPACE_NAME}</Heading>
        </Stack>

        <Inline as="nav" gap="sm" aria-label="Workspace sections">
          {SECTIONS.map(({ route: target, label }) => {
            const isCurrent = target === route;
            return (
              <Button
                key={target}
                variant={isCurrent ? "primary" : "ghost"}
                aria-current={isCurrent ? "page" : undefined}
                onPress={() => navigate(target)}
              >
                {label}
              </Button>
            );
          })}
        </Inline>

        <main>
          {route === "members" ? <MembersPage /> : <BillingPage />}
        </main>
      </Stack>
    </Card>
  );
}
