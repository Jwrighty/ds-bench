import { useLayoutEffect, useState } from "react";
import {
  Badge,
  type BadgeProps,
  Card,
  CardBody,
  Heading,
  Inline,
  Stack,
  Switch,
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";

type Status = "operational" | "degraded" | "down";

const statusBadges: Record<Status, { label: string; tone: BadgeProps["status"] }> = {
  operational: { label: "Operational", tone: "success" },
  // Cedar's "running" tone is its amber warning treatment.
  degraded: { label: "Degraded", tone: "running" },
  down: { label: "Down", tone: "error" },
};

const services: { name: string; status: Status; note: string }[] = [
  { name: "API", status: "operational", note: "Requests are being served normally." },
  { name: "Dashboard", status: "degraded", note: "Charts are slower than usual to load." },
  { name: "Webhooks", status: "down", note: "Deliveries are paused while we investigate." },
  { name: "Email", status: "operational", note: "Messages are sending on time." },
];

// There is no backend, so "last checked" is when this page was loaded.
const checkedAt = new Date();

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // The theme goes on <html> so that it covers the whole page, not just the app root.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <Stack as="main" gap="lg" className="page">
      <Inline as="header" gap="md" className="page-header">
        <Heading level={1}>Service status</Heading>
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </Inline>

      <Card>
        <ul className="services">
          {services.map(({ name, status, note }) => (
            <li key={name}>
              <CardBody>
                <Stack gap="sm">
                  <Inline gap="sm" className="service-header">
                    <Heading level={2} size="md">
                      {name}
                    </Heading>
                    <Badge status={statusBadges[status].tone}>{statusBadges[status].label}</Badge>
                  </Inline>
                  <Text size="sm" tone="muted">
                    {note}
                  </Text>
                </Stack>
              </CardBody>
            </li>
          ))}
        </ul>
      </Card>

      <Text size="sm" tone="muted">
        This page was last checked on{" "}
        <time dateTime={checkedAt.toISOString()}>
          {checkedAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}
        </time>
        .
      </Text>
    </Stack>
  );
}
