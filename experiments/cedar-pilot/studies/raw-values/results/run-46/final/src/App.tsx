import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { DarkPortalPreview } from "./DarkPortalPreview";

export default function App() {
  return (
    <main style={{ maxWidth: "48rem", margin: "0 auto", padding: "2rem 1rem" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="2xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before you switch it on.
            Only the preview below uses the dark theme; this page stays light.
          </Text>
        </Stack>
        <DarkPortalPreview />
      </Stack>
    </main>
  );
}
