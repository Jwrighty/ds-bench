import type { MouseEvent } from "react";
import { Card, CardBody, Heading, Stack, Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";
import "./App.css";
import { billing, members, workspaceName } from "./data";
import { type Route, useRoute } from "./router";

const navItems: { route: Route; label: string }[] = [
  { route: "members", label: "Members" },
  { route: "billing", label: "Billing" },
];

function MembersScreen() {
  return (
    <Stack gap="lg">
      <Heading level={2} size="lg">Members</Heading>
      <Card>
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
      </Card>
    </Stack>
  );
}

function BillingScreen() {
  return (
    <Stack gap="lg">
      <Heading level={2} size="lg">Billing</Heading>
      <Card>
        <CardBody>
          <dl className="billing-facts">
            <div>
              <dt>Plan</dt>
              <dd>{billing.plan}</dd>
            </div>
            <div>
              <dt>Monthly price</dt>
              <dd>{billing.monthlyPrice}</dd>
            </div>
            <div>
              <dt>Next invoice date</dt>
              <dd>{billing.nextInvoiceDate}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>
    </Stack>
  );
}

export default function App() {
  const [route, navigate] = useRoute();

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, next: Route) => {
    // Let the browser handle modified clicks (new tab, new window, etc.).
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    navigate(next);
  };

  return (
    <div className="app">
      <header className="app-header">
        <Stack gap="none">
          <Text as="span" size="sm" tone="muted">Workspace</Text>
          <Heading level={1} size="md">{workspaceName}</Heading>
        </Stack>
        <nav className="app-nav" aria-label="Workspace">
          {navItems.map((item) => (
            <a
              key={item.route}
              href={`/${item.route}`}
              aria-current={route === item.route ? "page" : undefined}
              onClick={(event) => handleNavClick(event, item.route)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main className="app-main">
        {route === "members" ? <MembersScreen /> : <BillingScreen />}
      </main>
    </div>
  );
}
