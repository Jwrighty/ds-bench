import { useEffect, useState } from "react";
import {
  Badge,
  Card,
  Heading,
  Stack,
  Switch,
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";

type ServiceStatus = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: ServiceStatus;
  note: string;
}

const services: Service[] = [
  {
    name: "API",
    status: "operational",
    note: "All endpoints are responding normally.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Charts take longer than usual to load for some accounts.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outgoing deliveries are queued and not being sent yet.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are being delivered within normal times.",
  },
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

  // Apply the theme to the whole document so body and components re-skin together.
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
      <div className="status-toolbar">
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </div>

      <Stack gap="lg">
        <Heading level={1} size="2xl">
          Service status
        </Heading>

        <Card padding="md">
          <ul className="status-list">
            {services.map((service) => (
              <li className="status-row" key={service.name}>
                <div className="status-row__details">
                  <Text as="span" weight="semibold">
                    {service.name}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </div>
                <Badge status={statusBadge[service.status]}>
                  {statusLabel[service.status]}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Text tone="muted" size="sm">
          Last checked: {lastChecked}.
        </Text>
      </Stack>
    </main>
  );
}
