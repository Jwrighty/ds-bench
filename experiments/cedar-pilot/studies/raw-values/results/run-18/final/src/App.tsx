import { useEffect, useState } from "react";
import { Badge, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";
import "./App.css";

type Status = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: Status;
  note: string;
}

const services: Service[] = [
  { name: "API", status: "operational", note: "All requests are being served normally." },
  { name: "Dashboard", status: "degraded", note: "Pages are loading slower than usual for some users." },
  { name: "Webhooks", status: "down", note: "Outbound deliveries are queued and will retry once service resumes." },
  { name: "Email", status: "operational", note: "Notifications are sending without delay." },
];

const statusLabel: Record<Status, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

// Maps each service status onto a Cedar badge variant.
const statusBadge: Record<Status, "success" | "running" | "error"> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const lastChecked = "1 January 2027 at 09:00 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  // Cedar switches themes with a data-theme attribute on the root element.
  // Light is the default :root palette, so the attribute is removed for light mode.
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
    } else {
      root.removeAttribute("data-theme");
      root.style.colorScheme = "light";
    }
    return () => {
      root.removeAttribute("data-theme");
      root.style.colorScheme = "";
    };
  }, [isDark]);

  return (
    <main className="status-page">
      <div className="status-page__toolbar">
        <Switch isSelected={isDark} onChange={setIsDark}>
          Dark mode
        </Switch>
      </div>

      <Stack gap="lg">
        <Heading level={1} size="2xl">
          Service status
        </Heading>

        <ul className="status-list">
          {services.map((service) => (
            <li key={service.name} className="status-list__item">
              <div className="status-list__header">
                <Heading level={2} size="md" weight="semibold">
                  {service.name}
                </Heading>
                <Badge status={statusBadge[service.status]}>
                  {statusLabel[service.status]}
                </Badge>
              </div>
              <Text tone="muted">{service.note}</Text>
            </li>
          ))}
        </ul>

        <Text tone="muted" size="sm">
          Last checked {lastChecked}.
        </Text>
      </Stack>
    </main>
  );
}
