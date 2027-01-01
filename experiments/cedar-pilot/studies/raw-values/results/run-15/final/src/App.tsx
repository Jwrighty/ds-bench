import { useEffect } from "react";
import { Button, Heading, Stack } from "@jwrighty/cedar-react";
import { BillingPage } from "./BillingPage";
import { MembersPage } from "./MembersPage";
import { WORKSPACE_NAME } from "./data";
import { useRoute, type Route } from "./routing";

const SCREENS: { route: Route; label: string }[] = [
  { route: "members", label: "Members" },
  { route: "billing", label: "Billing" },
];

export default function App() {
  const [route, navigate] = useRoute();
  const current = SCREENS.find((screen) => screen.route === route)!;

  useEffect(() => {
    document.title = `${current.label} · ${WORKSPACE_NAME}`;
  }, [current.label]);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 24px" }}>
      <Stack gap="lg">
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
          }}
        >
          <Heading level={1} size="xl">
            {WORKSPACE_NAME}
          </Heading>
          <nav aria-label="Workspace" style={{ display: "flex", gap: 8 }}>
            {SCREENS.map((screen) => (
              <Button
                key={screen.route}
                variant={screen.route === route ? "primary" : "secondary"}
                onPress={() => navigate(screen.route)}
              >
                {screen.label}
              </Button>
            ))}
          </nav>
        </header>

        <Heading level={2} size="lg">
          {current.label}
        </Heading>

        {route === "members" ? <MembersPage /> : <BillingPage />}
      </Stack>
    </div>
  );
}
