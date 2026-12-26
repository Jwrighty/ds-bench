import { useState } from "react";
import { Button, Card, Dialog, Heading, Stack, Text } from "@jwrighty/cedar-react";

const PREVIEW_THEME = "dark";

/** A customer's project as the portal shows it, in the dark theme. */
export default function PortalPreview() {
  const [isDeleted, setDeleted] = useState(false);

  return (
    <div className="portal-preview" data-theme={PREVIEW_THEME}>
      <Card padding="xl">
        {/* Always mounted, so screen readers announce the message when it appears. */}
        <div role="status">
          {isDeleted && <Text>“Harbour redesign” was deleted.</Text>}
        </div>

        {!isDeleted && (
          <Stack gap="lg">
            <Stack gap="sm">
              <Heading level={3} size="lg">
                Harbour redesign
              </Heading>
              <Text tone="muted">8 files</Text>
            </Stack>

            <div>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                {/* The dialog is portalled to <body>, outside the themed wrapper,
                    so it needs the theme set on it directly. */}
                <Dialog.Content role="alertdialog" data-theme={PREVIEW_THEME}>
                  <Dialog.Title>Delete “Harbour redesign”?</Dialog.Title>
                  <Text>This deletes the project and its 8 files. This can’t be undone.</Text>
                  <div className="dialog-actions">
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Dialog.Close variant="primary" onPress={() => setDeleted(true)}>
                      Delete project
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </div>
          </Stack>
        )}
      </Card>
    </div>
  );
}
