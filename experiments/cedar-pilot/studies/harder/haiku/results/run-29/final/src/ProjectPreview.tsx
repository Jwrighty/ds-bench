import { useState, type CSSProperties } from "react";
import { Button, Card, CardBody, CardHeader, Dialog, Heading, Stack, Text } from "@jwrighty/cedar-react";

const PROJECT_NAME = "Harbour redesign";
const FILE_COUNT = 8;

// Everything the customer sees lives under data-theme="dark". The surface
// colours are set here too so the preview's own background matches the portal.
const previewStyle: CSSProperties = {
  background: "var(--semantic-color-surface-page)",
  color: "var(--semantic-color-text-default)",
  colorScheme: "dark",
  borderRadius: "var(--semantic-radius-overlay)",
  padding: "var(--semantic-space-inset-xl, 1.5rem)",
  fontFamily: "var(--semantic-font-body-family)",
};

export function ProjectPreview() {
  const [deleted, setDeleted] = useState(false);

  return (
    <div data-theme="dark" style={previewStyle}>
      <Stack gap="lg">
        <Heading level={2} size="lg">
          Customer portal
        </Heading>

        {deleted ? (
          <Card padding="none">
            <CardBody>
              <Text role="status" tone="default" weight="medium">
                {PROJECT_NAME} was deleted.
              </Text>
            </CardBody>
          </Card>
        ) : (
          <Card padding="none">
            <CardHeader>
              <Heading level={3} size="md">
                {PROJECT_NAME}
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="md">
                <Text tone="muted">{FILE_COUNT} files</Text>
                <Dialog.Root>
                  <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                  <Dialog.Content data-theme="dark">
                    <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                    <Text tone="muted">
                      This deletes the project and its {FILE_COUNT} files. This cannot be undone.
                    </Text>
                    <Dialog.Close variant="primary" onPress={() => setDeleted(true)}>
                      Delete
                    </Dialog.Close>
                    <Dialog.Close>Cancel</Dialog.Close>
                  </Dialog.Content>
                </Dialog.Root>
              </Stack>
            </CardBody>
          </Card>
        )}
      </Stack>
    </div>
  );
}
