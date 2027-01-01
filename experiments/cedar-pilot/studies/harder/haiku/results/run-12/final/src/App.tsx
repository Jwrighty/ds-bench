import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { DarkPortalPreview } from "./DarkPortalPreview";

/**
 * Admin "Portal appearance" screen. This page always stays in the light theme;
 * only the preview below is dark.
 */
export default function App() {
  return (
    <main
      style={{
        maxWidth: "44rem",
        margin: "0 auto",
        padding: "2.5rem 1.5rem",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        minHeight: "100vh",
      }}
    >
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="2xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before
            you switch it on for customers. Try the preview below: deleting a
            project asks for confirmation, just as customers will see it.
          </Text>
        </Stack>

        <DarkPortalPreview />
      </Stack>
    </main>
  );
}
