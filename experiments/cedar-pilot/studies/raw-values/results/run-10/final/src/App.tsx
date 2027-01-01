import { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  Heading,
  Stack,
  StatusPill,
  Switch,
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";

type ServiceStatus = "operational" | "degraded" | "down";

type Service = {
  name: string;
  status: ServiceStatus;
  note: string;
};

const services: Service[] = [
  {
    name: "API",
    status: "operational",
    note: "All endpoints are responding normally.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Some pages are loading more slowly than usual.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Deliveries are queued and will retry once service is restored.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are sending on time.",
  },
];

const statusLabel: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const statusPillStatus: Record<ServiceStatus, "success" | "running" | "error"> =
  {
    operational: "success",
    degraded: "running",
    down: "error",
  };

const lastChecked = "1 January 2027 at 09:14 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar's dark theme is scoped by [data-theme="dark"]. Applying it to the
  // root element means the whole page, including the body background, follows.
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
      <header className="status-header">
        <Heading level={1} size="2xl">
          Service status
        </Heading>
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </header>

      <Card>
        <CardBody>
          <Stack as="ul" gap="md" className="status-list">
            {services.map((service) => (
              <li key={service.name} className="status-row">
                <div className="status-row-main">
                  <Text as="span" weight="semibold">
                    {service.name}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </div>
                <StatusPill status={statusPillStatus[service.status]}>
                  {statusLabel[service.status]}
                </StatusPill>
              </li>
            ))}
          </Stack>
        </CardBody>
      </Card>

      <Text tone="muted">Last checked {lastChecked}.</Text>
    </main>
  );
}
