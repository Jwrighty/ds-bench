import { useLayoutEffect, useState } from "react";
import {
  Badge,
  Box,
  Card,
  Heading,
  Inline,
  Stack,
  Switch,
  Text,
  type BadgeProps,
} from "@jwrighty/cedar-react";
import "./App.css";

type Status = "operational" | "degraded" | "down";

const statusBadges: Record<Status, { label: string; tone: BadgeProps["status"] }> = {
  operational: { label: "Operational", tone: "success" },
  degraded: { label: "Degraded", tone: "running" },
  down: { label: "Down", tone: "error" },
};

const services: { name: string; status: Status; note: string }[] = [
  { name: "API", status: "operational", note: "Requests are being served normally." },
  { name: "Dashboard", status: "degraded", note: "Charts are loading more slowly than usual." },
  { name: "Webhooks", status: "down", note: "Deliveries are failing. We are investigating." },
  { name: "Email", status: "operational", note: "Messages are sending on time." },
];

const lastChecked = { iso: "2026-12-26T09:00:00Z", label: "26 December 2026 at 09:00 UTC" };

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // The theme goes on <html> so the page background changes along with the content.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <Box as="main" padding="lg" className="page">
      <Stack gap="lg">
        <Inline as="header" gap="lg" className="page-header">
          <Heading level={1}>Service status</Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </Inline>

        <Card>
          <ul className="service-list">
            {services.map(({ name, status, note }) => (
              <Box as="li" padding="lg" key={name}>
                <Stack gap="sm">
                  <Inline gap="md" className="service-heading">
                    <Heading level={2} size="md">
                      {name}
                    </Heading>
                    <Badge status={statusBadges[status].tone}>{statusBadges[status].label}</Badge>
                  </Inline>
                  <Text size="sm" tone="muted">
                    {note}
                  </Text>
                </Stack>
              </Box>
            ))}
          </ul>
        </Card>

        <Text size="sm" tone="muted">
          This page was last checked on <time dateTime={lastChecked.iso}>{lastChecked.label}</time>.
        </Text>
      </Stack>
    </Box>
  );
}
