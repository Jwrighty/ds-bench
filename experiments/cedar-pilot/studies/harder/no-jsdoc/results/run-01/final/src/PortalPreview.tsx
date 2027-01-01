import { useState } from "react";
import {
  Card,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

const PREVIEW_THEME = "dark";

export function PortalPreview() {
  const [isDeleted, setDeleted] = useState(false);

  return (
    <section
      className="preview"
      data-theme={PREVIEW_THEME}
      aria-label="Dark theme preview of the customer portal"
    >
      {!isDeleted && (
        <Card padding="lg">
          <Stack gap="md">
            <Stack gap="sm">
              <Heading level={2} size="lg">
                Harbour redesign
              </Heading>
              <Text tone="muted">8 files</Text>
            </Stack>
            <Inline>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">
                  Delete project
                </Dialog.Trigger>
                {/* The dialog renders in <body>, outside this section, so it
                    does not inherit the theme and needs it set again. */}
                <Dialog.Content role="alertdialog" data-theme={PREVIEW_THEME}>
                  <Dialog.Title>Delete Harbour redesign?</Dialog.Title>
                  <Text>
                    This deletes the project and its 8 files. You can’t undo
                    this.
                  </Text>
                  <Inline gap="sm">
                    <Dialog.Close>Cancel</Dialog.Close>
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
        </Card>
      )}
      {/* Always mounted, so screen readers announce the message. */}
      <div role="status">
        {isDeleted && <Text>The project “Harbour redesign” was deleted.</Text>}
      </div>
    </section>
  );
}
