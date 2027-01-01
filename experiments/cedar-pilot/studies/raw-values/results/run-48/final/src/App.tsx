import { useEffect, useState } from "react";
import { Badge, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";
import { lastChecked, services, type ServiceStatus } from "./statusData";
import "./App.css";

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

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Cedar switches themes via data-theme on an ancestor. Light is the default
  // (no attribute), so removing it restores the light palette.
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
  }, [darkMode]);

  return (
    <main className="status-page">
      <Stack gap="lg">
        <div className="status-page__header">
          <Heading level={1} size="xl">
            Service status
          </Heading>
          <Switch isSelected={darkMode} onChange={setDarkMode}>
            Dark mode
          </Switch>
        </div>

        <ul className="status-list">
          {services.map((service) => (
            <li key={service.name} className="status-list__item">
              <div className="status-list__title">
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
        </ul>

        <Text tone="muted" size="sm">
          Last checked {lastChecked}.
        </Text>
      </Stack>
    </main>
  );
}
