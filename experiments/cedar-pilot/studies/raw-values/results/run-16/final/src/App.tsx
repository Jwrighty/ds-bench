import { useState } from "react";
import {
  Badge,
  Card,
  Heading,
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
    note: "All endpoints responding within normal latency.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Some pages load slowly for users in Europe.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outbound deliveries are failing; we are retrying them.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are being delivered without delay.",
  },
];

const statusDisplay: Record<
  ServiceStatus,
  { label: string; badge: "success" | "running" | "error" }
> = {
  operational: { label: "Operational", badge: "success" },
  degraded: { label: "Degraded", badge: "running" },
  down: { label: "Down", badge: "error" },
};

const lastChecked = "1 January 2027 at 03:12 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  return (
    <div
      className="status-page"
      data-theme={isDark ? "dark" : undefined}
    >
      <div className="status-page__inner">
        <header className="status-page__header">
          <Heading level={1} size="xl">
            Service status
          </Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </header>

        <ul className="status-page__list">
          {services.map((service) => {
            const display = statusDisplay[service.status];
            return (
              <li key={service.name}>
                <Card>
                  <div className="status-page__row">
                    <span className="status-page__name">{service.name}</span>
                    <Badge status={display.badge}>{display.label}</Badge>
                  </div>
                  <p className="status-page__note">{service.note}</p>
                </Card>
              </li>
            );
          })}
        </ul>

        <Text as="p" tone="muted" className="status-page__checked">
          Last checked {lastChecked}.
        </Text>
      </div>
    </div>
  );
}
