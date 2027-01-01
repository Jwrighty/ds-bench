import type { ReactNode } from "react";
import { Heading, Stack, Tabs, Text } from "@jwrighty/cedar-react";
import { WORKSPACE_NAME } from "./data";
import { navigate, type Route } from "./router";

const TABS: { id: Route; label: string }[] = [
  { id: "members", label: "Members" },
  { id: "billing", label: "Billing" },
];

interface ShellProps {
  route: Route;
  title: string;
  children: ReactNode;
}

/** Workspace header and section switcher shared by every screen. */
export function Shell({ route, title, children }: ShellProps) {
  return (
    <Stack gap="lg" style={{ maxWidth: "56rem", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <Stack gap="sm">
        <Text size="sm" tone="muted">Workspace</Text>
        <Heading level={1} size="xl">{WORKSPACE_NAME}</Heading>
      </Stack>

      <Tabs.Root
        selectedKey={route}
        onSelectionChange={(key) => navigate(String(key) as Route)}
      >
        <Tabs.List aria-label="Workspace sections">
          {TABS.map((tab) => (
            <Tabs.Tab key={tab.id} id={tab.id}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.Root>

      <main>
        <Stack gap="md">
          <Heading level={2} size="lg">{title}</Heading>
          {children}
        </Stack>
      </main>
    </Stack>
  );
}
