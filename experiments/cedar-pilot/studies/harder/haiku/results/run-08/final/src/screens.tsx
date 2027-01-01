import type { ReactNode } from "react";
import {
  Card,
  CardBody,
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import { billing, members, WORKSPACE_NAME } from "./data";
import { pathFor, type Screen } from "./router";

const NAV: { screen: Screen; label: string }[] = [
  { screen: "members", label: "Members" },
  { screen: "billing", label: "Billing" },
];

interface ShellProps {
  current: Screen;
  onNavigate: (screen: Screen) => void;
  children: ReactNode;
}

/** Workspace header, section navigation, and the page frame shared by both screens. */
export function Shell({ current, onNavigate, children }: ShellProps) {
  return (
    <div style={{ maxWidth: 880, margin: "0 auto", padding: "32px 24px" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Text size="sm" tone="muted">
            Workspace
          </Text>
          <Heading level={1} size="xl">
            {WORKSPACE_NAME}
          </Heading>
        </Stack>

        <nav aria-label="Workspace sections">
          <ul
            style={{
              display: "flex",
              gap: 8,
              listStyle: "none",
              margin: 0,
              padding: 0,
              borderBottom: "1px solid currentColor",
            }}
          >
            {NAV.map(({ screen, label }) => {
              const isCurrent = screen === current;
              return (
                <li key={screen}>
                  <a
                    href={pathFor(screen)}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={(event) => {
                      // Let modified clicks (new tab, etc.) use the real link.
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                      event.preventDefault();
                      onNavigate(screen);
                    }}
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      fontWeight: isCurrent ? 600 : 400,
                      textDecoration: isCurrent ? "underline" : "none",
                      textUnderlineOffset: 8,
                      textDecorationThickness: 2,
                      color: "inherit",
                    }}
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <main>{children}</main>
      </Stack>
    </div>
  );
}

export function MembersScreen() {
  return (
    <Stack gap="md">
      <Heading level={2} size="lg">
        Members
      </Heading>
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
    </Stack>
  );
}

export function BillingScreen() {
  const rows: [string, string][] = [
    ["Plan", billing.plan],
    ["Monthly price", `${billing.monthlyPrice} per month`],
    ["Next invoice", billing.nextInvoiceDate],
  ];

  return (
    <Stack gap="md">
      <Heading level={2} size="lg">
        Billing
      </Heading>
      <Card padding="lg">
        <CardBody>
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "max-content 1fr", gap: "12px 24px" }}>
            {rows.map(([label, value]) => (
              <div key={label} style={{ display: "contents" }}>
                <dt>
                  <Text tone="muted">{label}</Text>
                </dt>
                <dd style={{ margin: 0 }}>
                  <Text weight="medium">{value}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>
    </Stack>
  );
}
