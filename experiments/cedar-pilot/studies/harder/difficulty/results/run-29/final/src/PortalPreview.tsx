import { useState } from "react";
import { Card, Dialog, Heading, Stack, Text } from "@jwrighty/cedar-react";
import "./PortalPreview.css";

export function PortalPreview() {
  const [isConfirming, setConfirming] = useState(false);
  const [isDeleted, setDeleted] = useState(false);

  return (
    <div className="portal-preview" data-theme="dark">
      <Card padding="xl">
        <Stack gap="lg">
          {!isDeleted && (
            <>
              <Stack gap="sm">
                <Heading level={3} size="lg">
                  Harbour redesign
                </Heading>
                <Text tone="muted">8 files</Text>
              </Stack>
              <Dialog.Root isOpen={isConfirming} onOpenChange={setConfirming}>
                <Dialog.Trigger
                  variant="secondary"
                  className="portal-preview__action"
                >
                  Delete project
                </Dialog.Trigger>
                {/* The dialog is portalled to document.body, outside the themed
                    wrapper, so it needs the theme set on it directly. */}
                <Dialog.Content
                  role="alertdialog"
                  data-theme="dark"
                  data-portal-preview="dialog"
                  style={{ colorScheme: "dark" }}
                >
                  <Dialog.Title>Delete Harbour redesign?</Dialog.Title>
                  <Text>
                    This deletes the project and its 8 files. This cannot be
                    undone.
                  </Text>
                  <div className="portal-preview__dialog-actions">
                    <Dialog.Close variant="secondary" autoFocus>
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setDeleted(true)}
                    >
                      Delete project
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </>
          )}
          {/* Always mounted so screen readers announce the change. */}
          <div role="status">
            {isDeleted && <Text>Harbour redesign was deleted.</Text>}
          </div>
        </Stack>
      </Card>
      {/* Stands in for the dialog's backdrop, limited to the preview. */}
      {isConfirming && <div className="portal-preview__scrim" aria-hidden />}
    </div>
  );
}
