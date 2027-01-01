import { useState } from "react";
import { Box, Button, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { DarkPreview } from "./DarkPreview";

/**
 * Admin "Portal appearance" screen. This page stays in the light theme; only
 * the preview below is rendered with `data-theme="dark"`.
 */
export default function App() {
  // Bumping the key remounts the preview, restoring the project it shows.
  const [previewKey, setPreviewKey] = useState(0);

  return (
    <Box
      as="main"
      padding="lg"
      style={{
        minHeight: "100vh",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
      }}
    >
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Choose how the customer portal looks. Preview the dark theme below
            to see what customers will get before you switch the portal to
            dark.
          </Text>
        </Stack>

        <Stack gap="sm">
          <Heading level={2} size="md">
            Preview: dark theme
          </Heading>
          <Text tone="muted" size="sm">
            Try the preview as a customer would. Changes here don't affect the
            real portal.
          </Text>
          <Box>
            <Button
              variant="ghost"
              size="sm"
              onPress={() => setPreviewKey((k) => k + 1)}
            >
              Reset preview
            </Button>
          </Box>
        </Stack>

        <DarkPreview key={previewKey} />
      </Stack>
    </Box>
  );
}
