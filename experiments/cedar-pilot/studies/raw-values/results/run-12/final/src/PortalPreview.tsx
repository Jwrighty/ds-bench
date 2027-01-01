import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  Heading,
  Text,
} from "@jwrighty/cedar-react";

const PROJECT_NAME = "Harbour redesign";
const PROJECT_FILE_COUNT = 8;

type ProjectStatus = "active" | "deleted";

/**
 * A customer-facing preview of the portal, rendered in the dark theme.
 *
 * The wrapper sets `data-theme="dark"` so every Cedar component inside it
 * re-skins. The confirmation dialog portals to `document.body`, so it gets its
 * own `data-theme="dark"` rather than inheriting from the wrapper.
 */
export function PortalPreview() {
  const [status, setStatus] = useState<ProjectStatus>("active");
  const [isConfirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="portal-preview" data-theme="dark">
      {status === "active" ? (
        <Card>
          <CardHeader>
            <Heading level={2} size="lg">
              {PROJECT_NAME}
            </Heading>
          </CardHeader>
          <CardBody>
            <Text tone="muted">{PROJECT_FILE_COUNT} files</Text>
            <div className="portal-preview__actions">
              <Dialog.Root isOpen={isConfirmOpen} onOpenChange={setConfirmOpen}>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                <Dialog.Content data-theme="dark">
                  <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                  <Text tone="muted">
                    This removes the project and its {PROJECT_FILE_COUNT} files. This cannot be undone.
                  </Text>
                  <div className="portal-preview__dialog-actions">
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setStatus("deleted")}
                    >
                      Delete project
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </div>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody>
            <Text role="status" weight="semibold">
              {PROJECT_NAME} was deleted.
            </Text>
            <div className="portal-preview__actions">
              <Button variant="ghost" onPress={() => setStatus("active")}>
                Reset preview
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
