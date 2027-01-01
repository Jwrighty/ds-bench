import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";

export default function App() {
  return (
    <main style={{ maxWidth: "48rem", margin: "0 auto", padding: "2rem 1rem" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before
            you switch it on for customers. The preview below always shows the
            dark theme; the rest of this page stays light.
          </Text>
        </Stack>
        <PortalPreview />
      </Stack>
    </main>
  );
}
