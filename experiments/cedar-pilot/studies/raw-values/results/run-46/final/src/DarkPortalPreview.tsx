import { useState } from "react";
import { Box, Button, Card, Dialog, Heading, Stack, Text } from "@jwrighty/cedar-react";

type Stage = "active" | "deleted";

const PROJECT_NAME = "Harbour redesign";
const PROJECT_FILES = 8;

/**
 * A live preview of the customer portal in Cedar's dark theme.
 *
 * The theme is applied with `data-theme="dark"` on the preview wrapper and on
 * the confirmation dialog. The dialog is portalled to <body>, so it needs its
 * own attribute to be dark too.
 */
export function DarkPortalPreview() {
  const [stage, setStage] = useState<Stage>("active");
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Box
      as="section"
      padding="lg"
      data-theme="dark"
      aria-label="Customer portal preview, dark theme"
      style={{
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        border: "1px solid var(--semantic-color-border-default)",
        borderRadius: "0.75rem",
      }}
    >
      <Stack gap="md">
        <Heading level={2} size="lg">
          Customer portal
        </Heading>

        {stage === "active" ? (
          <Card padding="lg">
            <Stack gap="sm">
              <Heading level={3} size="md">
                {PROJECT_NAME}
              </Heading>
              <Text tone="muted">{PROJECT_FILES} files</Text>
              <Dialog.Root isOpen={confirmOpen} onOpenChange={setConfirmOpen}>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                <Dialog.Content data-theme="dark" role="alertdialog">
                  <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                  <Text>
                    This deletes the project and its {PROJECT_FILES} files. This cannot be undone.
                  </Text>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Dialog.Close variant="primary" onPress={() => setStage("deleted")}>
                      Delete
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </Stack>
          </Card>
        ) : (
          <Card padding="lg">
            <Stack gap="sm">
              <Text role="status">{PROJECT_NAME} was deleted.</Text>
              <div>
                <Button variant="ghost" onPress={() => setStage("active")}>
                  Reset preview
                </Button>
              </div>
            </Stack>
          </Card>
        )}
      </Stack>
    </Box>
  );
}
