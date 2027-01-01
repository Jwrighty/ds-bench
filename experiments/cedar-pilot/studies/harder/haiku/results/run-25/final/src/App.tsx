import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import DarkPreview from "./DarkPreview";

export default function App() {
  return (
    <main style={{ maxWidth: "640px", margin: "0 auto", padding: "32px 16px" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in dark mode before you turn it on.
            The preview below behaves like the real portal. This page stays in light mode.
          </Text>
        </Stack>

        <DarkPreview />
      </Stack>
    </main>
  );
}
