import { useEffect, useState } from "react";
import { Badge, Card, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";
import "./App.css";

type ServiceStatus = "operational" | "degraded" | "down";

interface Service {
  id: string;
  name: string;
  status: ServiceStatus;
  note: string;
}

const services: Service[] = [
  { id: "api", name: "API", status: "operational", note: "All requests are being served normally." },
  { id: "dashboard", name: "Dashboard", status: "degraded", note: "Pages are loading slowly for some customers." },
  { id: "webhooks", name: "Webhooks", status: "down", note: "Outgoing deliveries are queued and will retry." },
  { id: "email", name: "Email", status: "operational", note: "Messages are sending with normal delays." },
];

const statusLabel: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const statusBadge: Record<ServiceStatus, "success" | "running" | "error"> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const lastChecked = "1 January 2027 at 09:00 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.dataset.theme = "dark";
    } else {
      delete root.dataset.theme;
    }
  }, [isDark]);

  return (
    <main className="status-page">
      <Stack gap="lg">
        <div className="status-page__header">
          <Heading level={1} size="lg">
            Service status
          </Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </div>

        <Card padding="none">
          <ul className="status-list">
            {services.map((service) => (
              <li key={service.id} className="status-list__item">
                <div className="status-list__info">
                  <Text as="span" weight="semibold">
                    {service.name}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </div>
                <Badge status={statusBadge[service.status]}>{statusLabel[service.status]}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Text tone="muted" size="sm">
          Last checked {lastChecked}.
        </Text>
      </Stack>
    </main>
  );
}
