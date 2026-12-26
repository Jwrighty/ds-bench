import { useLayoutEffect, useState } from "react";
import {
  Card,
  CardBody,
  Heading,
  Inline,
  Stack,
  StatusPill,
  Switch,
  Text,
  type StatusPillProps,
} from "@jwrighty/cedar-react";
import "./App.css";

type ServiceStatus = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: ServiceStatus;
  note: string;
}

const statusDisplay: Record<
  ServiceStatus,
  { label: string; tone: StatusPillProps["status"] }
> = {
  operational: { label: "Operational", tone: "success" },
  degraded: { label: "Degraded", tone: "running" },
  down: { label: "Down", tone: "error" },
};

const services: Service[] = [
  { name: "API", status: "operational", note: "Requests are being served normally." },
  { name: "Dashboard", status: "operational", note: "Pages are loading as expected." },
  { name: "Webhooks", status: "degraded", note: "Deliveries are delayed by a few minutes." },
  { name: "Email", status: "down", note: "Outgoing email is not being sent. We are investigating." },
];

const lastChecked = new Date();

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // The theme goes on <html> so the page background changes along with the content.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <Stack as="main" gap="lg" className="status-page">
      <Inline className="status-page__spread">
        <Heading level={1} size="2xl">
          Service status
        </Heading>
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </Inline>

      <Stack as="ul" gap="md" className="status-page__list">
        {services.map(({ name, status, note }) => (
          <li key={name}>
            <Card>
              <CardBody>
                <Stack gap="sm">
                  <Inline className="status-page__spread">
                    <Heading level={2} size="md">
                      {name}
                    </Heading>
                    <StatusPill status={statusDisplay[status].tone}>
                      {statusDisplay[status].label}
                    </StatusPill>
                  </Inline>
                  <Text size="sm" tone="muted">
                    {note}
                  </Text>
                </Stack>
              </CardBody>
            </Card>
          </li>
        ))}
      </Stack>

      <Text size="sm" tone="muted">
        Last checked on{" "}
        <time dateTime={lastChecked.toISOString()}>
          {lastChecked.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}
        </time>
        .
      </Text>
    </Stack>
  );
}
