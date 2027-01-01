import { useState } from "react";
import {
  Box,
  Card,
  Dialog,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

const PROJECT = { name: "Harbour redesign", fileCount: 8 };

/**
 * A customer-facing preview of the portal, rendered in the dark theme.
 *
 * `data-theme="dark"` on the wrapper re-skins everything inside it. The
 * confirm dialog portals to <body>, so it gets its own `data-theme` too.
 */
export function DarkPreview() {
  const [deleted, setDeleted] = useState(false);

  return (
    <div
      data-theme="dark"
      aria-label="Customer portal preview, dark theme"
      role="region"
      style={{
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        border: "1px solid var(--semantic-color-border-default)",
      }}
    >
      <Box padding="lg">
        <Stack gap="md">
          <Heading level={2} size="lg">
            Your projects
          </Heading>

          {deleted ? (
            <Text role="status" tone="muted">
              {PROJECT.name} was deleted.
            </Text>
          ) : (
            <Card padding="lg">
              <Stack gap="sm">
                <Heading level={3} size="md">
                  {PROJECT.name}
                </Heading>
                <Text tone="muted">{PROJECT.fileCount} files</Text>

                <Dialog.Root>
                  <Dialog.Trigger variant="secondary">
                    Delete project
                  </Dialog.Trigger>
                  <Dialog.Content data-theme="dark">
                    <Dialog.Title>Delete {PROJECT.name}?</Dialog.Title>
                    <Text tone="muted">
                      This permanently deletes the project and its{" "}
                      {PROJECT.fileCount} files. This cannot be undone.
                    </Text>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setDeleted(true)}
                    >
                      Delete project
                    </Dialog.Close>
                    <Dialog.Close>Cancel</Dialog.Close>
                  </Dialog.Content>
                </Dialog.Root>
              </Stack>
            </Card>
          )}
        </Stack>
      </Box>
    </div>
  );
}
