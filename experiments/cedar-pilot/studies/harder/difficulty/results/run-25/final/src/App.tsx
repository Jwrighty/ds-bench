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

const statusBadges: Record<
  Status,
  { label: string; tone: BadgeProps["status"] }
> = {
  operational: { label: "Operational", tone: "success" },
  degraded: { label: "Degraded", tone: "running" },
  down: { label: "Down", tone: "error" },
};

const services: { name: string; status: Status; note: string }[] = [
  {
    name: "API",
    status: "operational",
    note: "Requests are completing normally.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Charts are loading more slowly than usual.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Deliveries are failing. We are investigating.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are being sent on time.",
  },
];

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar themes by attribute; setting it on <html> covers the whole page.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <Box as="main" padding="lg" className="page">
      <Stack gap="lg">
        <Inline gap="lg" className="page-header">
          <Heading level={1}>Service status</Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </Inline>

        <Stack as="ul" gap="md" aria-label="Services">
          {services.map(({ name, status, note }) => (
            <li key={name}>
              <Card padding="lg">
                <Stack gap="sm">
                  <Inline gap="md" className="service-header">
                    <Heading level={2} size="md">
                      {name}
                    </Heading>
                    <Badge status={statusBadges[status].tone}>
                      {statusBadges[status].label}
                    </Badge>
                  </Inline>
                  <Text size="sm" tone="muted">
                    {note}
                  </Text>
                </Stack>
              </Card>
            </li>
          ))}
        </Stack>

        <Text size="sm" tone="muted">
          Last checked on{" "}
          <time dateTime="2026-12-26T09:00:00Z">
            26 December 2026 at 09:00 UTC
          </time>
          .
        </Text>
      </Stack>
    </Box>
  );
}
