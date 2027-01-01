import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";

/**
 * Admin "Portal appearance" screen. This page always stays in the light theme;
 * only the preview below is rendered in dark.
 */
export default function App() {
  return (
    <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "var(--semantic-space-inset-xl)" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before
            you switch it on. The preview is interactive, so you can try
            deleting a project the way a customer would.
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
