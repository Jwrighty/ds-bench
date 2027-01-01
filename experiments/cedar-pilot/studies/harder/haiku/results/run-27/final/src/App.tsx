import { useEffect, useState } from "react";
import {
  Badge,
  Card,
  Heading,
  Inline,
  Stack,
  Switch,
  Text,
} from "@jwrighty/cedar-react";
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
    note: "Some customers are seeing slow page loads.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outbound deliveries are paused while we investigate.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are being delivered on time.",
  },
];

const STATUS_LABEL: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

// Cedar badge treatment for each status. The label is always shown as text,
// so the status does not depend on colour alone.
const STATUS_BADGE: Record<ServiceStatus, "success" | "running" | "error"> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const LAST_CHECKED = "09:30 UTC on 1 January 2027";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Cedar re-skins via [data-theme] on an ancestor. Setting it on <html> covers
  // the whole page, including the body background. Light mode is the default
  // :root palette, so the attribute is removed rather than set to "light".
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    return () => root.removeAttribute("data-theme");
  }, [darkMode]);

  return (
    <main className="status-page">
      <Stack gap="lg">
        <Heading level={1} size="xl">
          Service status
        </Heading>

        <Switch isSelected={darkMode} onChange={setDarkMode}>
          Dark mode
        </Switch>

        <Stack as="ul" gap="md" className="status-list">
          {services.map((service) => (
            <li key={service.name}>
              <Card padding="md">
                <Stack gap="sm">
                  <Inline gap="sm">
                    <Text as="strong" weight="semibold">
                      {service.name}
                    </Text>
                    <Badge status={STATUS_BADGE[service.status]}>
                      {STATUS_LABEL[service.status]}
                    </Badge>
                  </Inline>
                  <Text as="p" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </Stack>
              </Card>
            </li>
          ))}
        </Stack>

        <Text as="p" size="sm" tone="muted">
          Last checked at {LAST_CHECKED}.
        </Text>
      </Stack>
    </main>
  );
}
