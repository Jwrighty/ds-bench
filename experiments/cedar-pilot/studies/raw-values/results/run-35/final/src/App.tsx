import { useEffect, useState } from "react";
import { Badge, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";
import "./App.css";

type ServiceStatus = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: ServiceStatus;
  note: string;
}

const services: Service[] = [
  { name: "API", status: "operational", note: "All endpoints responding normally." },
  { name: "Dashboard", status: "degraded", note: "Pages load slowly for some regions." },
  { name: "Webhooks", status: "down", note: "Outgoing deliveries are queued and will retry." },
  { name: "Email", status: "operational", note: "Messages are sending without delay." },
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

// In-memory only: the ticket does not ask for persistence, so the page always
// starts in light mode.
const lastChecked = "1 January 2027 at 09:30 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar switches themes through a data-theme attribute on the root element.
  // Light mode is the default :root theme, so the attribute is removed.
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
      <Stack gap="lg">
        <div className="status-page__header">
          <Heading level={1} size="xl">
            Service status
          </Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </div>

        <Stack as="ul" gap="md" className="status-page__list">
          {services.map((service) => (
            <li key={service.name} className="status-page__item">
              <div className="status-page__row">
                <Heading level={2} size="sm">
                  {service.name}
                </Heading>
                <Badge status={statusBadge[service.status]}>
                  {statusLabel[service.status]}
                </Badge>
              </div>
              <Text tone="muted">{service.note}</Text>
            </li>
          ))}
        </Stack>

        <Text tone="muted" size="sm">
          Last checked {lastChecked}.
        </Text>
      </Stack>
    </main>
  );
}
