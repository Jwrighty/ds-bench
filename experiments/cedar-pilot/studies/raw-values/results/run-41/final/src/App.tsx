import { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  CardHeader,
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
    note: "Messages are being delivered on time.",
  },
];

const statusLabels: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

// Maps each service status onto a Cedar Badge/StatusPill status colour.
const statusPillStatus: Record<ServiceStatus, "success" | "running" | "error"> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const lastChecked = "Last checked at 09:40 UTC on 1 January 2027.";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar switches themes via the [data-theme] attribute. Applying it to the
  // root element re-themes the whole page, including the body background.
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
        <div className="status-page__toolbar">
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </div>

        <Heading level={1} size="lg">
          Service status
        </Heading>

        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Services
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack as="ul" gap="sm" className="status-page__list">
              {services.map((service) => (
                <li key={service.name} className="status-page__item">
                  <div className="status-page__row">
                    <Text as="span">{service.name}</Text>
                    <StatusPill status={statusPillStatus[service.status]}>
                      {statusLabels[service.status]}
                    </StatusPill>
                  </div>
                  <Text as="p" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </li>
              ))}
            </Stack>
          </CardBody>
        </Card>

        <Text as="p" tone="muted">
          {lastChecked}
        </Text>
      </Stack>
    </main>
  );
}
