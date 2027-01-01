import { useEffect, useRef, useState } from "react";
import {
  Card,
  Dialog,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

const PROJECT_NAME = "Harbour redesign";
const FILE_COUNT = 8;

/**
 * Live preview of the customer portal in the dark theme.
 *
 * The `data-theme="dark"` wrapper re-skins everything inside it through Cedar
 * tokens. The confirmation dialog portals to `document.body`, so it gets its
 * own `data-theme="dark"` to match the customer experience.
 */
export function PortalPreview() {
  const [deleted, setDeleted] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  // The delete button unmounts when the project is deleted, so move focus to
  // the confirmation message so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (deleted) {
      statusRef.current?.focus();
    }
  }, [deleted]);

  return (
    <section
      aria-label="Customer portal preview, dark theme"
      data-theme="dark"
      style={{
        backgroundColor: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        padding: "1.5rem",
      }}
    >
      {deleted ? (
        <div role="status" tabIndex={-1} ref={statusRef}>
          <Text weight="semibold">{PROJECT_NAME} was deleted.</Text>
        </div>
      ) : (
        <Card padding="lg">
          <Stack gap="sm">
            <Heading level={2} size="lg">
              {PROJECT_NAME}
            </Heading>
            <Text tone="muted">{FILE_COUNT} files</Text>

            <Dialog.Root>
              <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
              <Dialog.Content role="alertdialog" data-theme="dark">
                <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                <Text tone="muted">
                  This deletes the project and its {FILE_COUNT} files. This
                  can&apos;t be undone.
                </Text>
                <Dialog.Close variant="primary" onPress={() => setDeleted(true)}>
                  Delete project
                </Dialog.Close>
                <Dialog.Close>Cancel</Dialog.Close>
              </Dialog.Content>
            </Dialog.Root>
          </Stack>
        </Card>
      )}
    </section>
  );
}
