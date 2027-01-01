import {
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Tabs,
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";
import { billing, formatInvoiceDate, members, WORKSPACE_NAME } from "./data";
import { type Screen, useScreen } from "./routing";

const TABS: { id: Screen; label: string }[] = [
  { id: "members", label: "Members" },
  { id: "billing", label: "Billing" },
];

function MembersPanel() {
  return (
    <Table>
      <thead>
        <TableRow>
          <TableHeaderCell>Name</TableHeaderCell>
          <TableHeaderCell>Email</TableHeaderCell>
          <TableHeaderCell>Role</TableHeaderCell>
        </TableRow>
      </thead>
      <tbody>
        {members.map((member) => (
          <TableRow key={member.id}>
            <TableCell>{member.name}</TableCell>
            <TableCell>{member.email}</TableCell>
            <TableCell>{member.role}</TableCell>
          </TableRow>
        ))}
      </tbody>
    </Table>
  );
}

function BillingPanel() {
  return (
    <Card>
      <CardHeader>
        <Heading level={2} size="sm">
          Current plan
        </Heading>
      </CardHeader>
      <CardBody>
        <dl className="billing-details">
          <div>
            <dt>
              <Text tone="muted">Plan</Text>
            </dt>
            <dd>
              <Text>{billing.plan}</Text>
            </dd>
          </div>
          <div>
            <dt>
              <Text tone="muted">Monthly price</Text>
            </dt>
            <dd>
              <Text>{billing.monthlyPrice} per month</Text>
            </dd>
          </div>
          <div>
            <dt>
              <Text tone="muted">Next invoice</Text>
            </dt>
            <dd>
              <Text>{formatInvoiceDate(billing.nextInvoiceDate)}</Text>
            </dd>
          </div>
        </dl>
      </CardBody>
    </Card>
  );
}

export default function App() {
  const [screen, navigate] = useScreen();

  return (
    <main className="workspace-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Text tone="muted" size="sm">
            Workspace
          </Text>
          <Heading level={1} size="lg">
            {WORKSPACE_NAME}
          </Heading>
        </Stack>

        <Tabs.Root
          selectedKey={screen}
          onSelectionChange={(key) => navigate(String(key) as Screen)}
        >
          <Tabs.List aria-label="Workspace sections">
            {TABS.map((tab) => (
              <Tabs.Tab key={tab.id} id={tab.id}>
                {tab.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <Tabs.Panel id="members">
            <MembersPanel />
          </Tabs.Panel>
          <Tabs.Panel id="billing">
            <BillingPanel />
          </Tabs.Panel>
        </Tabs.Root>
      </Stack>
    </main>
  );
}
