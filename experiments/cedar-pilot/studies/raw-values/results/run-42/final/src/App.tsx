import { useEffect, useState } from "react";
import { Badge, Card, Heading, Switch, Text } from "@jwrighty/cedar-react";
import "./status.css";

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
    note: "Some pages are loading slower than usual.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outgoing webhook deliveries are paused.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are sending within normal times.",
  },
];

const statusLabels: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const statusBadgeVariant: Record<ServiceStatus, "success" | "running" | "error"> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const lastChecked = "09:00 UTC on 1 January 2027";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar's dark tokens are keyed to [data-theme="dark"]. Applying it to the
  // root element re-skins the whole page, including the body background.
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    return () => root.removeAttribute("data-theme");
  }, [isDark]);

  return (
    <main className="status-page">
      <header className="status-page__header">
        <Heading level={1} size="xl">
          Service status
        </Heading>
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </header>

      <Card padding="none">
        <ul className="status-list">
          {services.map((service) => (
            <li className="status-list__item" key={service.name}>
              <div className="status-list__summary">
                <Text as="span" weight="semibold">
                  {service.name}
                </Text>
                <Badge status={statusBadgeVariant[service.status]}>
                  {statusLabels[service.status]}
                </Badge>
              </div>
              <Text as="p" size="sm" tone="muted">
                {service.note}
              </Text>
            </li>
          ))}
        </ul>
      </Card>

      <Text as="p" size="sm" tone="muted" className="status-page__checked">
        Last checked at {lastChecked}.
      </Text>
    </main>
  );
}
