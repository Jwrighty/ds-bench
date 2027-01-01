import { useEffect, useState } from "react";
import { Heading, Stack, Tabs, Text } from "@jwrighty/cedar-react";
import { BillingScreen } from "./screens/BillingScreen";
import { MembersScreen } from "./screens/MembersScreen";
import { WORKSPACE_NAME } from "./data";
import { pathFor, screenFromPath, type Screen } from "./routes";

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => screenFromPath(window.location.pathname));

  useEffect(() => {
    // Unknown addresses fall back to Members; make the URL match what's shown.
    const canonical = pathFor(screen);
    if (window.location.pathname !== canonical) {
      window.history.replaceState(null, "", canonical);
    }

    // Keep the screen in sync with the browser's Back/Forward buttons.
    const onPopState = () => setScreen(screenFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // Runs once on mount; `screen` here is only the initial value.
  }, []);

  function go(next: Screen) {
    if (next === screen) return;
    window.history.pushState(null, "", pathFor(next));
    setScreen(next);
  }

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Text as="span" size="sm" tone="muted" weight="medium">
            Workspace
          </Text>
          <Heading level={1} size="xl">
            {WORKSPACE_NAME}
          </Heading>
        </Stack>

        <Tabs.Root
          selectedKey={screen}
          onSelectionChange={(key) => go(String(key) as Screen)}
          keyboardActivation="manual"
        >
          <Tabs.List aria-label="Workspace sections">
            <Tabs.Tab id="members">Members</Tabs.Tab>
            <Tabs.Tab id="billing">Billing</Tabs.Tab>
          </Tabs.List>
        </Tabs.Root>

        {screen === "members" ? <MembersScreen /> : <BillingScreen />}
      </Stack>
    </main>
  );
}
