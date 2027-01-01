import { useEffect, useState } from "react";
import { Badge, Card, CardBody, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";

type ServiceStatus = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: ServiceStatus;
  note: string;
}

const services: Service[] = [
  { name: "API", status: "operational", note: "All requests are being served normally." },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Some users are seeing slow page loads in Europe.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outgoing deliveries are paused and will be retried once service is restored.",
  },
  { name: "Email", status: "operational", note: "Messages are sending without delay." },
];

const STATUS_LABEL: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const STATUS_BADGE: Record<ServiceStatus, "success" | "running" | "error"> = {
  operational: "success",
  degraded: "running",
  down: "error",
};

const LAST_CHECKED = "1 January 2027 at 09:40 UTC";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Cedar switches themes via [data-theme] on an ancestor. Applying it to the
  // root element re-skins the whole page, including body background and
  // native form controls.
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
    } else {
      root.removeAttribute("data-theme");
      root.style.colorScheme = "light";
    }
  }, [darkMode]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        padding: "var(--semantic-space-inset-xl)",
      }}
    >
      <main style={{ maxWidth: "40rem", margin: "0 auto" }}>
        <Stack gap="lg">
          <Stack gap="md">
            <Switch isSelected={darkMode} onChange={setDarkMode}>
              Dark mode
            </Switch>
            <Heading level={1} size="xl">
              Service status
            </Heading>
          </Stack>

          <Stack gap="sm" as="ul" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {services.map((service) => (
              <li key={service.name}>
                <Card>
                  <CardBody>
                    <Stack gap="sm">
                      <Stack gap="none">
                        <Heading level={2} size="sm">
                          {service.name}
                        </Heading>
                        <div>
                          <Badge status={STATUS_BADGE[service.status]}>
                            {STATUS_LABEL[service.status]}
                          </Badge>
                        </div>
                      </Stack>
                      <Text tone="muted">{service.note}</Text>
                    </Stack>
                  </CardBody>
                </Card>
              </li>
            ))}
          </Stack>

          <Text tone="muted" size="sm">
            Last checked {LAST_CHECKED}.
          </Text>
        </Stack>
      </main>
    </div>
  );
}
