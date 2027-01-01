import { useState } from "react";
import { Card, CardBody, Dialog, Heading, Stack, Text } from "@jwrighty/cedar-react";

/**
 * A customer-facing preview of the portal in the dark theme.
 *
 * Everything inside the wrapper is themed dark. The confirmation dialog is
 * portalled to document.body, so it sets its own `data-theme` to stay dark.
 */
export function PortalPreview() {
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="portal-preview" data-theme="dark">
      {deleted ? (
        <div role="status">
          <Text tone="muted">Harbour redesign was deleted.</Text>
        </div>
      ) : (
        <Card>
          <CardBody>
            <Stack gap="md">
              <Heading level={3} size="lg">
                Harbour redesign
              </Heading>
              <Text tone="muted">8 files</Text>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                <Dialog.Content data-theme="dark">
                  <Dialog.Title>Delete project?</Dialog.Title>
                  <Text>
                    Harbour redesign and its 8 files will be deleted. This can't be undone.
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
    </div>
  );
}
