import { useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

// The theme the customer sees. It is needed in two places: the preview surface,
// and the confirmation dialog, which renders in document.body and so does not
// inherit from the surface.
const PREVIEW_THEME = "dark";

export function PortalPreview() {
  const [isDeleted, setDeleted] = useState(false);
  const deletedMessage = useRef<HTMLParagraphElement>(null);

  // The "Delete project" button is gone after deleting, so move focus to the
  // result instead of letting it fall back to the top of the page.
  useEffect(() => {
    if (isDeleted) deletedMessage.current?.focus();
  }, [isDeleted]);

  return (
    <div className="preview-surface" data-theme={PREVIEW_THEME}>
      <Card padding="xl">
        {isDeleted ? (
          <Text ref={deletedMessage} tabIndex={-1}>
            Harbour redesign was deleted.
          </Text>
        ) : (
          <Stack gap="lg">
            <Stack gap="sm">
              <Heading level={3} size="lg">
                Harbour redesign
              </Heading>
              <Text tone="muted">8 files</Text>
            </Stack>
            <Inline>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">
                  Delete project
                </Dialog.Trigger>
                <Dialog.Content
                  role="alertdialog"
                  isDismissable={false}
                  data-theme={PREVIEW_THEME}
                >
                  <Dialog.Title>Delete Harbour redesign?</Dialog.Title>
                  <Text>
                    This deletes the project and its 8 files. You can’t undo
                    this.
                  </Text>
                  <Inline gap="sm" className="dialog-actions">
                    <Dialog.Close autoFocus>Cancel</Dialog.Close>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setDeleted(true)}
                    >
                      Delete project
                    </Dialog.Close>
                  </Inline>
                </Dialog.Content>
              </Dialog.Root>
            </Inline>
          </Stack>
        )}
      </Card>
    </div>
  );
}
