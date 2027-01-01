import { useEffect, useState } from "react";
import { Badge, Heading, Stack, Switch, Text } from "@jwrighty/cedar-react";

type Status = "operational" | "degraded" | "down";

interface Service {
  name: string;
  status: Status;
  note: string;
}

// In-memory data only; there is no backend.
const services: Service[] = [
  {
    name: "API",
    status: "operational",
    note: "Responding normally, with requests completing in under 200 ms.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Some charts load slowly for accounts with long histories.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Deliveries are queued and will be retried once service resumes.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Notifications are sending on time.",
  },
];

const statusLabel: Record<Status, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
};

// Maps each service status onto a Cedar Badge status colour.
const badgeStatus = {
  operational: "success",
  degraded: "running",
  down: "error",
} as const;

const lastChecked = "1 January 2027 at 09:15 UTC";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Cedar re-skins through a data-theme attribute. Setting it on <html> themes
  // the whole page, including the body background and scrollbars.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = darkMode ? "cedar-dark" : "cedar-light";
    root.style.colorScheme = darkMode ? "dark" : "light";
    return () => {
      delete root.dataset.theme;
      root.style.colorScheme = "";
    };
  }, [darkMode]);

  return (
    <main
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        padding: "var(--base-space-6)",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
      }}
    >
      <div style={{ maxWidth: "40rem", margin: "0 auto" }}>
        <Stack gap="lg">
          <Switch isSelected={darkMode} onChange={setDarkMode}>
            Dark mode
          </Switch>

          <Heading level={1} size="2xl">
            Service status
          </Heading>

          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              background: "var(--semantic-color-surface-raised)",
              border: "1px solid var(--semantic-color-border-default)",
            }}
          >
            {services.map((service, index) => (
              <li
                key={service.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--base-space-4)",
                  padding: "var(--base-space-4)",
                  borderTop:
                    index === 0
                      ? "none"
                      : "1px solid var(--semantic-color-border-default)",
                }}
              >
                <div>
                  <Text as="div" weight="semibold">
                    {service.name}
                  </Text>
                  <Text as="div" size="sm" tone="muted">
                    {service.note}
                  </Text>
                </div>
                <Badge status={badgeStatus[service.status]}>
                  {statusLabel[service.status]}
                </Badge>
              </li>
            ))}
          </ul>

          <Text tone="muted">Last checked {lastChecked}.</Text>
        </Stack>
      </div>
    </main>
  );
}
