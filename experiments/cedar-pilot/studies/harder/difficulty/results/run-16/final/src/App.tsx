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

const STATUS_BADGES: Record<Status, { label: string; tone: BadgeProps["status"] }> = {
  operational: { label: "Operational", tone: "success" },
  degraded: { label: "Degraded", tone: "running" },
  down: { label: "Down", tone: "error" },
};

const SERVICES: { name: string; status: Status; note: string }[] = [
  { name: "API", status: "operational", note: "Requests are responding normally." },
  { name: "Dashboard", status: "degraded", note: "Charts are loading more slowly than usual." },
  { name: "Webhooks", status: "down", note: "Deliveries are failing. We are investigating." },
  { name: "Email", status: "operational", note: "Messages are sending on time." },
];

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Set on <html> so the page background and scrollbars follow the theme too.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <Box as="main" padding="lg" className="page">
      <Stack gap="lg">
        <Inline as="header" className="page-header">
          <Heading level={1}>Service status</Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </Inline>

        <Card>
          <ul className="services">
            {SERVICES.map(({ name, status, note }) => (
              <Stack as="li" gap="sm" className="service" key={name}>
                <Inline className="service-title">
                  <Heading level={2} size="md">
                    {name}
                  </Heading>
                  <Badge status={STATUS_BADGES[status].tone}>{STATUS_BADGES[status].label}</Badge>
                </Inline>
                <Text size="sm" tone="muted">
                  {note}
                </Text>
              </Stack>
            ))}
          </ul>
        </Card>

        <Text size="sm" tone="muted">
          Last checked on 26 December 2026 at 09:00 UTC.
        </Text>
      </Stack>
    </Box>
  );
}
