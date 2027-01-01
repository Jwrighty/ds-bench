import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    <main className="app">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before
            you switch it on. The preview below behaves like the real portal.
          </Text>
        </Stack>

        <Stack gap="sm">
          <Heading level={2} size="sm">
            Dark theme preview
          </Heading>
          <PortalPreview />
        </Stack>
      </Stack>
    </main>
  );
}
