import { useState } from "react";
import { Card, CardBody, Dialog, Heading, Text } from "@jwrighty/cedar-react";

const PROJECT_NAME = "Harbour redesign";
const FILE_COUNT = 8;

/**
 * A live preview of the customer portal, always rendered in the dark theme.
 *
 * The wrapper carries `data-theme="dark"` so everything inside it resolves to
 * dark tokens. The dialog portals to `document.body`, so it gets its own
 * `data-theme="dark"` too; otherwise the confirmation would render light.
 */
export function PortalPreview() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <section className="portal-preview" data-theme="dark" aria-label="Customer portal preview">
      <Heading level={2} size="lg">
        Projects
      </Heading>

      <Card>
        <CardBody>
          {isDeleted ? (
            <Text role="status">{PROJECT_NAME} was deleted.</Text>
          ) : (
            <div className="portal-preview__project">
              <div className="portal-preview__details">
                <Heading level={3} size="md">
                  {PROJECT_NAME}
                </Heading>
                <Text tone="muted">{FILE_COUNT} files</Text>
              </div>

              <Dialog.Root>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                <Dialog.Content data-theme="dark">
                  <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                  <p>
                    This will permanently delete the project and its {FILE_COUNT} files. This cannot
                    be undone.
                  </p>
                  <div className="portal-preview__actions">
                    <Dialog.Close variant="secondary">Cancel</Dialog.Close>
                    <Dialog.Close variant="primary" onPress={() => setIsDeleted(true)}>
                      Delete
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </div>
          )}
        </CardBody>
      </Card>
    </section>
  );
}
