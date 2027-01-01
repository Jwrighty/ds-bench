import { useEffect, useState } from "react";
import { Badge, Heading, Inline, Stack, Switch, Text } from "@jwrighty/cedar-react";
import "./status.css";

type ServiceStatus = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: ServiceStatus;
  note: string;
}

const services: Service[] = [
  { name: "API", status: "operational", note: "All endpoints responding normally." },
  { name: "Dashboard", status: "degraded", note: "Charts load slowly for some accounts." },
  { name: "Webhooks", status: "down", note: "Deliveries are queued and will retry shortly." },
  { name: "Email", status: "operational", note: "Messages are sending without delay." },
];

const STATUS_LABELS: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const STATUS_BADGE: Record<ServiceStatus, "success" | "running" | "error"> = {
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
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
  }, [isDark]);

  return (
    <main className="status-page">
      <Stack gap="lg">
        <Inline gap="md">
          <Heading level={1} size="xl">
            Service status
          </Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </Inline>

        <ul className="status-list" aria-label="Services">
          {services.map((service) => (
            <li key={service.name} className="status-row">
              <Text as="strong" weight="semibold">
                {service.name}
              </Text>
              <Text as="span" tone="muted" className="status-note">
                {service.note}
              </Text>
              <Badge status={STATUS_BADGE[service.status]}>
                {STATUS_LABELS[service.status]}
              </Badge>
            </li>
          ))}
        </ul>

        <Text as="p" tone="muted" size="sm">
          Last checked {lastChecked}.
        </Text>
      </Stack>
    </main>
  );
}
