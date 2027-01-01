import { useEffect, useState } from "react";
import { Badge, Heading, Switch, Text } from "@jwrighty/cedar-react";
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
    note: "Some customers are seeing slow page loads.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Deliveries are queued and will be retried once service is restored.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are sending within a few minutes.",
  },
];

const statusLabels: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const statusBadgeVariants: Record<
  ServiceStatus,
  "success" | "running" | "error"
> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const lastChecked = "1 January 2027 at 09:30 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar re-skins whenever the <html> element carries data-theme="dark".
  // Removing the attribute returns the page to the light default.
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

      <ul className="status-list">
        {services.map((service) => (
          <li className="status-list__item" key={service.name}>
            <div className="status-list__details">
              <span className="status-list__name">{service.name}</span>
              <span className="status-list__note">{service.note}</span>
            </div>
            <Badge status={statusBadgeVariants[service.status]}>
              {statusLabels[service.status]}
            </Badge>
          </li>
        ))}
      </ul>

      <Text as="p" tone="muted" size="sm" className="status-page__footer">
        Last checked {lastChecked}. Statuses are refreshed every five minutes.
      </Text>
    </main>
  );
}
