import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  Dialog,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

const PROJECT = { name: "Harbour redesign", files: 8 };

/**
 * A live preview of the customer portal in Cedar's dark theme.
 *
 * The `data-theme="dark"` scope is set on this wrapper only, so nothing outside
 * the preview changes. The dialog is portalled to document.body by React Aria,
 * so it carries its own `data-theme` to stay dark.
 */
export function DarkPortalPreview() {
  const [deleted, setDeleted] = useState(false);

  return (
    <section aria-label="Dark theme preview">
      <div
        data-theme="dark"
        style={{
          background: "var(--semantic-color-surface-page)",
          color: "var(--semantic-color-text-default)",
          colorScheme: "dark",
          padding: "1.5rem",
          borderRadius: "var(--component-card-radius, 0.75rem)",
          border: "1px solid var(--semantic-color-border-default)",
        }}
      >
        <Stack gap="lg">
          <Text size="sm" tone="muted" weight="medium">
            Customer portal preview
          </Text>

          {deleted ? (
            <Card>
              <CardBody>
                <Stack gap="md">
                  <Text role="status">
                    {PROJECT.name} was deleted.
                  </Text>
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onPress={() => setDeleted(false)}
                    >
                      Restore preview project
                    </Button>
                  </div>
                </Stack>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardBody>
                <Stack gap="md">
                  <Heading level={2} size="md">
                    {PROJECT.name}
                  </Heading>
                  <Text tone="muted">{PROJECT.files} files</Text>

                  <div>
                    <Dialog.Root>
                      <Dialog.Trigger variant="secondary">
                        Delete project
                      </Dialog.Trigger>
                      <Dialog.Content
                        data-theme="dark"
                        style={{ colorScheme: "dark" }}
                      >
                        <Dialog.Title>
                          Delete “{PROJECT.name}”?
                        </Dialog.Title>
                        <Text tone="muted">
                          This permanently deletes the project and its{" "}
                          {PROJECT.files} files. This cannot be undone.
                        </Text>
                        <Stack gap="sm">
                          <Dialog.Close
                            variant="primary"
                            onPress={() => setDeleted(true)}
                          >
                            Delete project
                          </Dialog.Close>
                          <Dialog.Close>Cancel</Dialog.Close>
                        </Stack>
                      </Dialog.Content>
                    </Dialog.Root>
                  </div>
                </Stack>
              </CardBody>
            </Card>
          )}
        </Stack>
      </div>
    </section>
  );
}
