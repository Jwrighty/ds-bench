import { useEffect, useRef, useState } from "react";
import { Box, Button, Card, Dialog, Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";

export default function PortalPreview() {
  const [isDeleted, setIsDeleted] = useState(false);
  const deletedMessage = useRef<HTMLElement>(null);

  // The "Delete project" button is gone after deleting, so give focus a new home.
  useEffect(() => {
    if (isDeleted) deletedMessage.current?.focus();
  }, [isDeleted]);

  return (
    <Box
      data-theme="dark"
      padding="lg"
      style={{
        colorScheme: "dark",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        borderRadius: "var(--semantic-radius-overlay)",
      }}
    >
      <Dialog.Root>
        <Card padding="lg">
          {isDeleted ? (
            <Text ref={deletedMessage} tabIndex={-1} role="status">
              Harbour redesign was deleted.
            </Text>
          ) : (
            <Stack gap="md">
              <Stack gap="sm">
                <Heading level={3} size="md">
                  Harbour redesign
                </Heading>
                <Text tone="muted">8 files</Text>
              </Stack>
              <Inline>
                <Dialog.Trigger>Delete project</Dialog.Trigger>
              </Inline>
            </Stack>
          )}
        </Card>

        {/* The dialog renders at the end of <body>, outside the Box above,
            so it needs the theme set on it directly. */}
        <Dialog.Content role="alertdialog" data-theme="dark" style={{ colorScheme: "dark" }}>
          <Dialog.Title>Delete Harbour redesign?</Dialog.Title>
          <Text>This deletes the project and its 8 files. You can’t undo this.</Text>
          <Inline gap="sm" style={{ justifyContent: "flex-end" }}>
            <Dialog.Close>Cancel</Dialog.Close>
            <Dialog.Close variant="primary" onPress={() => setIsDeleted(true)}>
              Delete project
            </Dialog.Close>
          </Inline>
        </Dialog.Content>
      </Dialog.Root>
    </Box>
  );
}
