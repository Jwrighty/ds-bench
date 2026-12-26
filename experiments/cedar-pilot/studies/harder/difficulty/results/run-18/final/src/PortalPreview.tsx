import { useState } from "react";
import { Card, Dialog, Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";

const PREVIEW_THEME = "dark";

// The delete button is gone once the project is, so move focus to the result.
const focusOnMount = (element: HTMLElement | null) => element?.focus();

export default function PortalPreview() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <div className="portal-preview" data-theme={PREVIEW_THEME}>
      <Card padding="xl">
        {isDeleted ? (
          <div className="portal-preview__result" ref={focusOnMount} tabIndex={-1}>
            <Text>“Harbour redesign” was deleted.</Text>
          </div>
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
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                {/* The dialog is portalled to <body>, so it needs the theme itself. */}
                <Dialog.Content role="alertdialog" data-theme={PREVIEW_THEME}>
                  <Dialog.Title>Delete “Harbour redesign”?</Dialog.Title>
                  <Text>This deletes the project and its 8 files. You can’t undo this.</Text>
                  <Inline gap="sm">
                    <Dialog.Close variant="secondary">Cancel</Dialog.Close>
                    <Dialog.Close variant="primary" onPress={() => setIsDeleted(true)}>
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
