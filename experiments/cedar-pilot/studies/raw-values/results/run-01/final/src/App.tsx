import { useEffect, useState } from "react";
import { Badge, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";
import "./App.css";

type ServiceStatus = "operational" | "degraded" | "down";

type Service = {
  id: string;
  name: string;
  status: ServiceStatus;
  note: string;
};

const services: Service[] = [
  {
    id: "api",
    name: "API",
    status: "operational",
    note: "All endpoints are responding normally.",
  },
  {
    id: "dashboard",
    name: "Dashboard",
    status: "degraded",
    note: "Some pages are loading more slowly than usual.",
  },
  {
    id: "webhooks",
    name: "Webhooks",
    status: "down",
    note: "Outgoing webhooks are not being delivered.",
  },
  {
    id: "email",
    name: "Email",
    status: "operational",
    note: "Notifications are being sent on time.",
  },
];

// Each status pairs a visible label with a Badge colour, so colour is never the only cue.
const statusBadge: Record<
  ServiceStatus,
  { label: string; badgeStatus: "success" | "running" | "error" }
> = {
  operational: { label: "Operational", badgeStatus: "success" },
  degraded: { label: "Degraded", badgeStatus: "running" },
  down: { label: "Down", badgeStatus: "error" },
};

const lastChecked = "1 January 2027 at 03:15 UTC";

export default function App() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    return () => {
      root.removeAttribute("data-theme");
    };
  }, [isDark]);

  return (
    <main className="status-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1}>Service status</Heading>
          <Switch isSelected={isDark} onChange={setIsDark}>
            Dark mode
          </Switch>
        </Stack>

        <ul className="status-page__list" aria-label="Services">
          {services.map((service) => {
            const { label, badgeStatus } = statusBadge[service.status];
            return (
              <li key={service.id} className="status-page__row">
                <div className="status-page__name">
                  <Text as="span" weight="semibold">
                    {service.name}
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </div>
                <Badge status={badgeStatus}>{label}</Badge>
              </li>
            );
          })}
        </ul>

        <Text tone="muted">Last checked {lastChecked}.</Text>
      </Stack>
    </main>
  );
}
