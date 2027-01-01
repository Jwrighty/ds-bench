import { useState } from "react";
import {
  Button,
  Card,
  Dialog,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";

const PROJECT_NAME = "Harbour redesign";
const FILE_COUNT = 8;

/**
 * A customer's portal screen rendered in the dark theme.
 *
 * `data-theme="dark"` on the section themes everything inline. The confirmation
 * dialog is portalled to document.body, so it gets its own `data-theme` on
 * Dialog.Content; otherwise it would render in the light theme.
 */
function DarkPortalPreview() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <section
      className="portal-preview"
      data-theme="dark"
      aria-label="Dark theme preview of the customer portal"
    >
      <Stack gap="lg">
        {isDeleted ? (
          <Stack gap="md">
            <Text role="status" weight="medium">
              {PROJECT_NAME} was deleted.
            </Text>
            <div>
              <Button variant="ghost" onPress={() => setIsDeleted(false)}>
                Restore preview
              </Button>
            </div>
          </Stack>
        ) : (
          <Card padding="md">
            <Stack gap="md">
              <Stack gap="sm">
                <Heading level={2} size="md">
                  {PROJECT_NAME}
                </Heading>
                <Text tone="muted">{FILE_COUNT} files</Text>
              </Stack>

              <div>
                <Dialog.Root>
                  <Dialog.Trigger variant="secondary">
                    Delete project
                  </Dialog.Trigger>
                  <Dialog.Content data-theme="dark">
                    <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                    <Text as="p">
                      This permanently deletes the project and its {FILE_COUNT}{" "}
                      files. This can't be undone.
                    </Text>
                    <Stack gap="sm">
                      <Dialog.Close
                        variant="primary"
                        onPress={() => setIsDeleted(true)}
                      >
                        Delete project
                      </Dialog.Close>
                      <Dialog.Close>Cancel</Dialog.Close>
                    </Stack>
                  </Dialog.Content>
                </Dialog.Root>
              </div>
            </Stack>
          </Card>
        )}
      </Stack>
    </section>
  );
}

export default function App() {
  return (
    <main className="admin-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before
            you switch it on. This page always stays light.
          </Text>
        </Stack>

        <Stack gap="sm">
          <Heading level={2} size="sm">
            Dark theme preview
          </Heading>
          <DarkPortalPreview />
        </Stack>
      </Stack>
    </main>
  );
}
