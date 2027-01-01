import { useEffect, useState } from "react";
import { Badge, Heading, Switch, Text } from "@jwrighty/cedar-react";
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
    note: "All endpoints responding within normal latency.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Some charts load slowly for accounts with large histories.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outbound deliveries are queued and will retry once service is restored.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Notification emails are sending normally.",
  },
];

// Cedar's Badge variants are neutral / running / success / error, so map each
// status onto the closest one. The status word is always shown as text too, so
// colour is never the only signal.
const badgeStatus = {
  operational: "success",
  degraded: "running",
  down: "error",
} as const;

const statusLabel: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const lastChecked = "09:14 UTC on 1 January 2027";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar's tokens switch palette on [data-theme="dark"], so setting it on the
  // root element re-skins the whole page, including the body background.
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.dataset.theme = "dark";
    } else {
      delete root.dataset.theme;
    }
    return () => {
      delete root.dataset.theme;
    };
  }, [isDark]);

  return (
    <main className="status-page">
      <div className="status-header">
        <Heading level={1} size="xl">
          Service status
        </Heading>
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </div>

      <ul className="status-list" style={{ marginTop: "1.5rem" }}>
        {services.map((service) => (
          <li key={service.name} className="status-row">
            <div className="status-row-main">
              <Text as="strong" weight="semibold">
                {service.name}
              </Text>
              <Text as="span" size="sm" tone="muted">
                {service.note}
              </Text>
            </div>
            <Badge status={badgeStatus[service.status]}>
              {statusLabel[service.status]}
            </Badge>
          </li>
        ))}
      </ul>

      <Text as="p" tone="muted" style={{ marginTop: "1.5rem" }}>
        Last checked at {lastChecked}.
      </Text>
    </main>
  );
}
