import { useState } from "react";
import {
  Badge,
  Card,
  Heading,
  Stack,
  Switch,
  Text,
} from "@jwrighty/cedar-react";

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
    note: "All endpoints responding normally.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Pages are loading slowly for some users.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outbound deliveries are paused while we investigate.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Messages are being delivered within a few minutes.",
  },
];

const statusLabels: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

const statusBadge: Record<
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

  return (
    <div
      data-theme={isDark ? "cedar-dark" : "cedar-light"}
      style={{
        minHeight: "100vh",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        padding: "2rem 1rem",
        boxSizing: "border-box",
      }}
    >
      <main
        style={{
          maxWidth: "40rem",
          margin: "0 auto",
        }}
      >
        <Stack gap="lg">
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>

          <Heading level={1} size="2xl">
            Service status
          </Heading>

          <Stack
            as="ul"
            gap="md"
            style={{ listStyle: "none", margin: 0, padding: 0 }}
          >
            {services.map((service) => (
              <li key={service.name}>
                <Card padding="md">
                  <Stack gap="sm">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "1rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <Heading level={2} size="sm">
                        {service.name}
                      </Heading>
                      <Badge status={statusBadge[service.status]}>
                        {statusLabels[service.status]}
                      </Badge>
                    </div>
                    <Text tone="muted">{service.note}</Text>
                  </Stack>
                </Card>
              </li>
            ))}
          </Stack>

          <Text tone="muted">Last checked: {lastChecked}.</Text>
        </Stack>
      </main>
    </div>
  );
}
